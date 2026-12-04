
from pathlib import Path
from functools import lru_cache
import re
import json
import unicodedata
from difflib import SequenceMatcher
from urllib.parse import urlencode
from urllib.request import Request, urlopen

import pandas as pd
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field
from fastapi.encoders import jsonable_encoder

from scripts.sentiment_recommender import recommend_products

router = APIRouter(prefix="/api", tags=["SkinMatch API"])

PROJECT_ROOT = Path(__file__).resolve().parents[2]
DATA_DIR = PROJECT_ROOT / "data" / "processed"

FEATURES_FILE = DATA_DIR / "ingredient_features.csv"
ORIGINAL_CATALOGUE_FILE = PROJECT_ROOT / "data" / "raw" / "product_info.csv"
BROWSE_COLUMNS = {
    "product_id", "product_name", "brand_name", "primary_category",
    "secondary_category", "tertiary_category", "price_usd", "rating",
    "reviews", "ingredients", "highlights", "loves_count", "out_of_stock",
    "size", "variation_type", "variation_value", "variation_desc",
    "child_count", "child_max_price", "child_min_price", "sale_price_usd",
    "limited_edition", "new", "online_only", "sephora_exclusive",
}

# Approximate display conversion only; not a live exchange rate.
USD_TO_INR = 85.0


class RecommendationRequest(BaseModel):
    category: str = Field(default="Skincare", pattern="^(Skincare|Hair|Body)$")
    skin_type: str | None = None
    skin_concerns: list[str] = Field(min_length=1)
    max_price_inr: float | None = Field(default=None, gt=0)
    avoid_ingredients: list[str] = Field(default_factory=list)
    top_n: int = Field(default=10, ge=1, le=50)


@lru_cache(maxsize=1)
def load_catalogue():
    if not FEATURES_FILE.exists():
        raise RuntimeError(f"Product dataset not found: {FEATURES_FILE}")

    return pd.read_csv(FEATURES_FILE, low_memory=False)


@lru_cache(maxsize=1)
def load_browse_catalogue():
    if not ORIGINAL_CATALOGUE_FILE.exists():
        raise RuntimeError(
            f"Original product catalogue not found: {ORIGINAL_CATALOGUE_FILE}"
        )

    return pd.read_csv(ORIGINAL_CATALOGUE_FILE, low_memory=False, usecols=lambda column: column in BROWSE_COLUMNS)


def clean_records(df):
    safe_df = df.astype(object).where(pd.notna(df), None)
    return jsonable_encoder(safe_df.to_dict(orient="records"))


def parse_list(value):
    if not isinstance(value, str) or not value.strip():
        return []

    import ast

    try:
        parsed = ast.literal_eval(value)
        return parsed if isinstance(parsed, list) else [str(parsed)]
    except (ValueError, SyntaxError):
        return [item.strip() for item in value.split(",") if item.strip()]


@router.get("/health")
def api_health():
    return {
        "status": "healthy",
        "service": "SkinMatch AI API"
    }


@router.get("/products")
def get_products(
    search: str | None = None,
    category: str | None = None,
    limit: int = Query(default=20, ge=1, le=100)
):
    df = load_browse_catalogue().copy()

    if search:
        search_text = search.strip()
        mask = (
            df["product_name"].fillna("").str.contains(
                search_text, case=False, regex=False
            )
            | df["brand_name"].fillna("").str.contains(
                search_text, case=False, regex=False
            )
        )
        df = df[mask]

    if category:
        df = df[
            df["primary_category"].fillna("").str.contains(
                category.strip(), case=False, regex=False
            )
        ]

    columns = [
        "product_id",
        "product_name",
        "brand_name",
        "primary_category",
        "secondary_category",
        "price_usd",
        "rating",
        "reviews",
        "detected_ingredients",
        "ingredient_concerns",
    ]

    columns = [col for col in columns if col in df.columns]

    # Return only the fields needed by the frontend.
    df = df[columns].copy()
    df = df.head(limit).copy()

    if "price_usd" in df.columns:
        df["price_inr"] = (
            pd.to_numeric(df["price_usd"], errors="coerce") * USD_TO_INR
        ).round(0)

    return {
        "total": len(df),
        "currency": "INR",
        "approximate_usd_to_inr_rate": USD_TO_INR,
        "products": clean_records(df)
    }


CARE_CONCERN_TERMS = {
    "dryness & damage": ["dry", "damage", "repair", "hydrating", "conditioner"],
    "breakage & split ends": ["breakage", "split ends", "damage", "repair"],
    "frizz": ["frizz", "smoothing", "smooth", "humidity", "anti-frizz"],
    "scalp buildup": ["scalp", "buildup", "clarifying", "dandruff"],
    "hair thinning": ["thinning", "volume", "hair loss", "density"],
    "dryness": ["dryness", "dry", "hydrating", "moisturizing", "nourishing"],
    "rough texture": ["rough texture", "exfoliation", "smoothing", "texture"],
    "uneven tone": ["uneven skin tone", "dark spots", "brightening", "tone"],
    "ingrown hairs": ["ingrown", "razor bumps", "shaving", "exfoliating"],
    "body acne": ["body acne", "acne", "blemish", "clogged pores"],
}

def recommend_from_full_catalogue(request, max_price_usd):
    """Rank hair/body products from the full catalogue when review features are unavailable."""
    df = load_browse_catalogue().copy()
    category_pattern = {"Hair": r"hair", "Body": r"bath\s*&\s*body|body"}[request.category]
    df = df[df["primary_category"].fillna("").str.contains(category_pattern, case=False, regex=True)].copy()
    if df.empty:
        return df

    if "out_of_stock" in df.columns:
        available = pd.to_numeric(df["out_of_stock"], errors="coerce").fillna(0) == 0
        df = df.loc[available].copy()

    if max_price_usd is not None and "price_usd" in df.columns:
        prices = pd.to_numeric(df["price_usd"], errors="coerce")
        df = df[prices.isna() | (prices <= max_price_usd)].copy()

    if request.avoid_ingredients:
        ingredients_text = df.get("ingredients", pd.Series("", index=df.index)).fillna("").astype(str)
        for ingredient in request.avoid_ingredients:
            ingredients_text = ingredients_text[~ingredients_text.str.contains(re.escape(ingredient), case=False, regex=True)]
        df = df.loc[ingredients_text.index].copy()

    if df.empty:
        return df

    text_columns = [column for column in ["product_name", "brand_name", "primary_category", "secondary_category", "tertiary_category", "highlights", "ingredients"] if column in df.columns]
    searchable = df[text_columns].fillna("").astype(str).agg(" ".join, axis=1).str.lower()
    concern_scores = []
    for concern in request.skin_concerns:
        terms = CARE_CONCERN_TERMS.get(concern.lower().strip(), [concern.lower().strip()])
        hits = sum(searchable.str.contains(re.escape(term), regex=True, na=False).astype(float) for term in terms)
        concern_scores.append((hits > 0).astype(float))
    df["concern_score"] = sum(concern_scores) / max(1, len(concern_scores))
    df = df[df["concern_score"] > 0].copy()
    if df.empty:
        return df

    ratings = pd.to_numeric(df.get("rating", 0), errors="coerce").fillna(0).clip(0, 5) / 5
    df["rating_score"] = ratings
    df["recommendation_score"] = 0.75 * df["concern_score"] + 0.25 * df["rating_score"]
    df["final_score"] = df["recommendation_score"]
    df["detected_ingredients"] = df.get("ingredients", pd.Series("", index=df.index)).fillna("").astype(str)
    df["ingredient_concerns"] = str(request.skin_concerns)
    df["review_count"] = 0
    df["positive_sentiment_pct"] = 0
    df["negative_sentiment_pct"] = 0
    df["mean_sentiment"] = 0
    df["sentiment_available"] = False
    df["recommendation_method"] = "Concern and catalogue-text match with product rating; review sentiment is unavailable for this category."
    display_columns = [
        "product_id", "product_name", "brand_name", "primary_category",
        "secondary_category", "price_usd", "rating", "reviews",
        "final_score", "recommendation_score", "detected_ingredients",
        "ingredient_concerns", "review_count", "positive_sentiment_pct",
        "negative_sentiment_pct", "mean_sentiment", "sentiment_available",
        "recommendation_method",
    ]
    results = df.sort_values(["final_score", "rating"], ascending=False).head(request.top_n)
    return results[[column for column in display_columns if column in results.columns]]

@router.post("/recommendations")
def get_recommendations(request: RecommendationRequest):
    try:
        max_price_usd = (
            request.max_price_inr / USD_TO_INR
            if request.max_price_inr is not None
            else None
        )

        # Check that requested exclusions have corresponding model features.
        available_columns = (
            set(load_catalogue().columns)
            if request.category == "Skincare" and request.avoid_ingredients
            else set()
        )

        unsupported = []
        for ingredient in (request.avoid_ingredients if request.category == "Skincare" else []):
            normalized = re.sub(
                r"[^a-z0-9]+", "_", ingredient.lower()
            ).strip("_")
            feature_column = f"ingredient_{normalized}"

            if feature_column not in available_columns:
                unsupported.append(ingredient)

        if unsupported:
            raise HTTPException(
                status_code=422,
                detail={
                    "message": "Some excluded ingredients are not supported by the current ingredient features.",
                    "unsupported_ingredients": unsupported
                }
            )

        if request.category == "Skincare":
            results = recommend_products(
                skin_concerns=request.skin_concerns,
                category=request.category,
                max_price_usd=max_price_usd,
                avoid_ingredients=request.avoid_ingredients,
                top_n=request.top_n
            )
            results["sentiment_available"] = True
            results["recommendation_method"] = "Concern relevance, product rating, and available customer review sentiment."
        else:
            results = recommend_from_full_catalogue(request, max_price_usd)

        results = results.copy()

        if "price_usd" in results.columns:
            results["price_inr"] = (
                pd.to_numeric(results["price_usd"], errors="coerce")
                * USD_TO_INR
            ).round(0)

        return {
            "status": "success",
            "count": len(results),
            "profile": {
                "category": request.category,
                "skin_type": request.skin_type,
                "skin_concerns": request.skin_concerns,
                "max_price_inr": request.max_price_inr,
                "avoid_ingredients": request.avoid_ingredients
            },
            "currency": "INR",
            "approximate_usd_to_inr_rate": USD_TO_INR,
            "note": (
                "Skin recommendations use product features and available review sentiment. Hair and body results use catalogue-text concern matching and product ratings because review-sentiment features are not available for those categories. Recommendations are informational, not medical advice."
            ),
            "recommendations": clean_records(results)
        }

    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Recommendation generation failed: {str(exc)}"
        )


@router.get("/products/{product_id}")
def get_product_details(product_id: str):
    df = load_browse_catalogue()
    matches = df[df["product_id"].astype(str) == product_id]

    if matches.empty:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    product = matches.iloc[0].to_dict()

    ingredient_items = parse_list(product.get("ingredients"))
    product["detected_ingredients"] = parse_list(product.get("detected_ingredients")) or ingredient_items
    product["ingredient_text"] = "\n".join(str(item).strip() for item in ingredient_items if str(item).strip())
    product["ingredient_concerns"] = parse_list(product.get("ingredient_concerns"))
    product["ingredient_categories"] = parse_list(product.get("ingredient_categories"))
    product["product_highlights"] = parse_list(product.get("highlights"))
    product["ingredients_missing"] = not bool(product["ingredient_text"])

    price_usd = pd.to_numeric(
        pd.Series([product.get("price_usd")]), errors="coerce"
    ).iloc[0]

    product["price_inr"] = (
        round(float(price_usd) * USD_TO_INR, 0)
        if pd.notna(price_usd)
        else None
    )

    return {
        "currency": "INR",
        "approximate_usd_to_inr_rate": USD_TO_INR,
        "product": clean_records(pd.DataFrame([product]))[0]
    }


def normalize_product_text(value):
    value = unicodedata.normalize("NFKD", str(value or ""))
    value = "".join(character for character in value if not unicodedata.combining(character))
    return " ".join(re.findall(r"[a-z0-9]+", value.lower()))


def product_name_match_score(expected, candidate, brand):
    expected = normalize_product_text(expected)
    candidate = normalize_product_text(candidate)
    normalized_brand = normalize_product_text(brand)
    if normalized_brand and candidate.startswith(normalized_brand + " "):
        candidate = candidate[len(normalized_brand):].strip()
    if not expected or not candidate:
        return 0.0
    if expected == candidate:
        return 1.0

    expected_tokens = set(expected.split())
    candidate_tokens = set(candidate.split())
    token_coverage = len(expected_tokens & candidate_tokens) / max(len(expected_tokens), len(candidate_tokens))
    sequence_score = SequenceMatcher(None, expected, candidate).ratio()
    return max(token_coverage, sequence_score)


@lru_cache(maxsize=512)
def find_open_beauty_facts_image(product_id):
    """Find a high-confidence community photo by brand and product name."""
    catalogue = load_browse_catalogue()
    product_rows = catalogue[catalogue["product_id"].astype(str) == str(product_id)]
    if product_rows.empty:
        return None

    product = product_rows.iloc[0]
    product_name = str(product.get("product_name") or "").strip()
    brand_name = str(product.get("brand_name") or "").strip()
    if not product_name or not brand_name or brand_name.lower() in {"nan", "none"}:
        return None

    generic_name_words = {"a", "an", "and", "for", "from", "in", "mini", "of", "the", "to", "with"}
    distinctive_name_words = [
        word for word in normalize_product_text(product_name).split()
        if word not in generic_name_words
    ][:2]
    search_terms = " ".join([brand_name, *(distinctive_name_words or product_name.split()[:2])])

    query = urlencode({
        "search_terms": search_terms,
        "search_simple": "1",
        "action": "process",
        "json": "1",
        "page_size": "20",
        "fields": "product_name,brands,code,image_front_url,image_url",
    })
    request = Request(
        f"https://world.openbeautyfacts.org/cgi/search.pl?{query}",
        headers={"User-Agent": "SkinMatchAI-college-demo/1.0"},
    )

    try:
        with urlopen(request, timeout=7) as response:
            payload = json.loads(response.read().decode("utf-8"))
    except Exception:
        return None

    expected_brand = normalize_product_text(brand_name)
    best_candidate = None
    best_score = 0.0
    for candidate in payload.get("products", []):
        candidate_brands = [normalize_product_text(value) for value in str(candidate.get("brands") or "").split(",")]
        brand_matches = any(
            candidate_brand == expected_brand
            or (len(expected_brand.split()) >= 2 and expected_brand in candidate_brand)
            for candidate_brand in candidate_brands
        )
        if not brand_matches:
            continue

        image_url = candidate.get("image_front_url") or candidate.get("image_url")
        if not image_url or not str(image_url).startswith("https://images.openbeautyfacts.org/"):
            continue

        score = product_name_match_score(product_name, candidate.get("product_name"), brand_name)
        if score > best_score:
            best_candidate = candidate
            best_score = score

    # Keep the threshold conservative: a close name is not enough if it points to another variant.
    if best_candidate is None or best_score < 0.88:
        return None

    barcode = str(best_candidate.get("code") or "").strip()
    return {
        "image_url": best_candidate.get("image_front_url") or best_candidate.get("image_url"),
        "source_name": "Open Beauty Facts",
        "source_url": f"https://world.openbeautyfacts.org/product/{barcode}" if barcode else "https://world.openbeautyfacts.org/",
        "license": "CC BY-SA 3.0",
        "match": "Brand and product-name match",
    }


@router.get("/product-image/{product_id}")
def get_product_image(product_id: str):
    """Return an optional, attributed image when an exact-name community match exists."""
    if not re.fullmatch(r"[A-Za-z0-9_-]{1,32}", product_id):
        raise HTTPException(status_code=400, detail="Invalid product ID")
    return {"image": find_open_beauty_facts_image(product_id)}
