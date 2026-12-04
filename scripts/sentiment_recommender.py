from pathlib import Path
import pandas as pd
import numpy as np

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# ==================================================
# 1. PATHS
# ==================================================

PROJECT_ROOT = Path(__file__).resolve().parents[1]

DATA_FILE = PROJECT_ROOT / "data" / "processed" / "ingredient_features.csv"
SENTIMENT_FILE = PROJECT_ROOT / "data" / "processed" / "product_sentiment.csv"

# ==================================================
# 2. SKIN CONCERN MAPPING
# ==================================================

CONCERN_MAP = {
    "acne": ["acne", "clogged pores", "oiliness"],
    "acne & breakouts": ["acne", "clogged pores", "oiliness"],
    "dark spots": ["uneven skin tone"],
    "uneven skin tone": ["uneven skin tone"],
    "dryness": ["dryness", "skin barrier"],
    "dehydration": ["dehydration", "dryness"],
    "redness": ["redness"],
    "fine lines": ["fine lines"],
    "texture": ["texture"],
    "dullness": ["dullness", "uneven skin tone"],
    "sensitive skin": ["sensitive skin", "redness"],
    "dryness & damage": ["dryness", "damage", "conditioning"],
    "breakage & split ends": ["breakage", "split ends", "damage"],
    "frizz": ["frizz", "smoothing", "humidity"],
    "scalp buildup": ["scalp", "buildup", "clarifying"],
    "hair thinning": ["thinning", "volume", "hair loss"],
    "rough texture": ["rough texture", "exfoliation", "texture"],
    "uneven tone": ["uneven skin tone", "dark spots", "brightening"],
    "ingrown hairs": ["ingrown hair", "razor bumps", "exfoliation"],
    "body acne": ["body acne", "acne", "clogged pores"],
}

# ==================================================
# 3. LOAD & MERGE PRODUCT DATA
# ==================================================

def load_products():

    df = pd.read_csv(DATA_FILE, low_memory=False)
    sentiment = pd.read_csv(SENTIMENT_FILE, low_memory=False)

    if "product_id" not in df.columns:
        raise ValueError(
            "product_id is missing from ingredient_features.csv"
        )

    if "product_id" not in sentiment.columns:
        raise ValueError(
            "product_id is missing from product_sentiment.csv"
        )

    # Clean product IDs
    df["product_id"] = df["product_id"].astype(str).str.strip()
    sentiment["product_id"] = sentiment["product_id"].astype(str).str.strip()

    # Merge sentiment into product dataset
    df = df.merge(
        sentiment[
            [
                "product_id",
                "review_count",
                "mean_sentiment",
                "positive_sentiment_pct",
                "negative_sentiment_pct",
                "recommendation_pct",
            ]
        ],
        on="product_id",
        how="left",
    )

    # Fill missing sentiment information
    df["review_count"] = df["review_count"].fillna(0)
    df["mean_sentiment"] = df["mean_sentiment"].fillna(0)
    df["positive_sentiment_pct"] = df["positive_sentiment_pct"].fillna(0)
    df["negative_sentiment_pct"] = df["negative_sentiment_pct"].fillna(0)
    df["recommendation_pct"] = df["recommendation_pct"].fillna(0)

    # Clean product text
    text_columns = [
        "ingredients_clean",
        "highlights",
        "product_name",
        "brand_name",
        "primary_category",
        "secondary_category",
    ]

    for column in text_columns:
        if column in df.columns:
            df[column] = df[column].fillna("").astype(str)

    # Numeric columns
    numeric_columns = ["rating", "reviews", "price_usd"]

    for column in numeric_columns:
        if column in df.columns:
            df[column] = pd.to_numeric(
                df[column], errors="coerce"
            ).fillna(0)

    return df

# ==================================================
# 4. BUILD PRODUCT TEXT
# ==================================================

def build_product_text(df):

    return (
        df["product_name"] + " "
        + df["brand_name"] + " "
        + df["ingredients_clean"] + " "
        + df["highlights"] + " "
        + df["primary_category"] + " "
        + df["secondary_category"]
    )

# ==================================================
# 5. RECOMMEND PRODUCTS
# ==================================================

def recommend_products(
    skin_concerns,
    max_price_usd=None,
    avoid_ingredients=None,
    top_n=10,
    category="Skincare",
):

    df = load_products()

    category = (category or "Skincare").strip().lower()
    category_pattern = {
        "skincare": r"skin",
        "hair": r"hair",
        "body": r"bath\s*&\s*body|body",
    }.get(category)
    if category_pattern and "primary_category" in df.columns:
        category_mask = df["primary_category"].fillna("").str.contains(
            category_pattern, case=False, regex=True
        )
        df = df.loc[category_mask].copy()

    if df.empty:
        return df

    product_text = build_product_text(df)

    # TF-IDF
    vectorizer = TfidfVectorizer(
        stop_words="english",
        ngram_range=(1, 2),
        min_df=2,
        max_features=20000,
    )

    product_vectors = vectorizer.fit_transform(product_text)

    # Normalize skin concerns
    expanded_concerns = []

    for concern in skin_concerns:

        concern = concern.lower().strip()

        expanded_concerns.extend(
            CONCERN_MAP.get(concern, [concern])
        )

    expanded_concerns = list(set(expanded_concerns))

    user_query = " ".join(expanded_concerns)

    user_vector = vectorizer.transform([user_query])

    similarity_scores = cosine_similarity(
        user_vector,
        product_vectors,
    ).flatten()

    df["text_similarity"] = similarity_scores

    # Concern matching
    concern_columns = [
        f"concern_{concern.replace(' ', '_')}"
        for concern in expanded_concerns
    ]

    available_columns = [
        column for column in concern_columns
        if column in df.columns
    ]

    if available_columns:

        df["concern_score"] = (
            df[available_columns].sum(axis=1)
            / len(available_columns)
        )

    else:
        df["concern_score"] = 0

    # Rating score
    df["rating_score"] = df["rating"] / 5.0

    # Original recommendation score
    df["recommendation_score"] = (
        0.45 * df["text_similarity"]
        + 0.40 * df["concern_score"]
        + 0.15 * df["rating_score"]
    )

    # ==============================================
    # SENTIMENT SCORING
    # ==============================================

    # Convert sentiment from [-1, 1] to [0, 1]
    df["sentiment_score"] = (
        df["mean_sentiment"] + 1
    ) / 2

    df["sentiment_score"] = df["sentiment_score"].clip(0, 1)

    # Confidence adjustment based on review volume
    # Low review counts have less influence
    df["sentiment_confidence"] = (
        df["review_count"] / (df["review_count"] + 20)
    )

    # Shrink low-confidence sentiment toward neutral (0.5)
    df["adjusted_sentiment"] = (
        0.5
        + df["sentiment_confidence"]
        * (df["sentiment_score"] - 0.5)
    )

    # ==============================================
    # FINAL SCORE: 80% ORIGINAL + 20% SENTIMENT
    # ==============================================

    df["final_score"] = (
        0.80 * df["recommendation_score"]
        + 0.20 * df["adjusted_sentiment"]
    )

    # ==============================================
    # FILTERING
    # ==============================================

    # Price filter
    if max_price_usd is not None:
        df = df[df["price_usd"] <= max_price_usd]

    # Ingredient exclusions
    if avoid_ingredients:

        avoid_ingredients = [
            item.lower().strip()
            for item in avoid_ingredients
        ]

        for ingredient in avoid_ingredients:

            column = f"ingredient_{ingredient.replace(' ', '_')}"

            if column in df.columns:
                df = df[df[column] == 0]

    # Out-of-stock filter
    if "out_of_stock" in df.columns:
        df = df[df["out_of_stock"] == 0]

    # ==============================================
    # RANK PRODUCTS
    # ==============================================

    df = df.sort_values(
        by="final_score",
        ascending=False,
    )

    results = df.head(top_n)

    # Display columns
    display_columns = [
        "product_id",
        "product_name",
        "brand_name",
        "primary_category",
        "price_usd",
        "rating",
        "reviews",
        "recommendation_score",
        "mean_sentiment",
        "review_count",
        "positive_sentiment_pct",
        "negative_sentiment_pct",
        "adjusted_sentiment",
        "final_score",
        "detected_ingredients",
        "ingredient_concerns",
    ]

    display_columns = [
        column for column in display_columns
        if column in results.columns
    ]

    return results[display_columns]

# ==================================================
# 6. TEST
# ==================================================

if __name__ == "__main__":

    recommendations = recommend_products(
        skin_concerns=["acne & breakouts", "dark spots"],
        max_price_usd=50,
        avoid_ingredients=[],
        top_n=10,
    )

    print("\n" + "=" * 100)
    print("SKINMATCH AI - SENTIMENT-AWARE PRODUCT RECOMMENDATIONS")
    print("=" * 100)

    print(
        recommendations.to_string(index=False)
    )

    # Save recommendations
    output_file = (
        PROJECT_ROOT
        / "data"
        / "processed"
        / "sentiment_recommendations.csv"
    )

    recommendations.to_csv(output_file, index=False)

    print("\nRecommendations saved to:")
    print(output_file)

    print("\nSENTIMENT-AWARE RECOMMENDATION SUCCESSFUL!")