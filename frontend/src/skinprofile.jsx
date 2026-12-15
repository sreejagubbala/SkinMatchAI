import { useState } from "react";
import { getIngredientInfo } from "./ingredientInfo";
import { fallbackForCategory, useResolvedProductImage } from "./productImages";
import { apiUrl } from "./api";
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Check,
  LoaderCircle,
  Star,
  FlaskConical,
} from "lucide-react";


const API_URL = apiUrl("recommendations");

const skinTypes = ["Oily", "Dry", "Combination", "Normal", "Sensitive"];

const careAreas = [
  { id: "skin", label: "Skin", category: "Skincare", detail: "Face and skin concerns" },
  { id: "hair", label: "Hair", category: "Hair", detail: "Scalp and hair concerns" },
  { id: "body", label: "Body", category: "Body", detail: "Body care concerns" },
];

const concernsByArea = {
  skin: ["Acne & breakouts", "Dryness", "Dark spots", "Uneven skin tone", "Redness", "Fine lines", "Texture", "Dullness"],
  hair: ["Dryness & damage", "Breakage & split ends", "Frizz", "Scalp buildup", "Hair thinning"],
  body: ["Dryness", "Rough texture", "Uneven tone", "Ingrown hairs", "Body acne"],
};

const budgets = [
  { label: "Under ₹500", max: 500 },
  { label: "₹500 – ₹1,000", max: 1000 },
  { label: "₹1,000 – ₹2,000", max: 2000 },
  { label: "₹2,000+", max: null },
];

const ingredients = [
  "Niacinamide",
  "Salicylic Acid",
  "Hyaluronic Acid",
  "Glycerin",
  "Retinol",
  "Vitamin C",
  "Ceramides",
  "Azelaic Acid",
  "Squalane",
  "Panthenol",
  "Centella Asiatica",
  "Tea Tree Oil",
  "Lactic Acid",
  "Glycolic Acid",
  "Zinc",
  "Allantoin",
  "Colloidal Oatmeal",
  "Shea Butter",
  "Benzoyl Peroxide",
  "Peptides",
];

const formatPrice = (price) =>
  price == null
    ? "Price unavailable"
    : new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }).format(price);

function parseList(value) {
  if (Array.isArray(value)) return value;
  if (typeof value !== "string" || !value.trim()) return [];

  // The backend currently returns Python-style list strings.
  return value
    .replace(/^\s*\[/, "")
    .replace(/\]\s*$/, "")
    .split(",")
    .map((item) => item.trim().replace(/^['"]|['"]$/g, ""))
    .filter(Boolean);
}


function ProductCard({ product, index }) {
  const [details, setDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");
  const [showDetails, setShowDetails] = useState(false);
  const [selectedIngredient, setSelectedIngredient] = useState("");
  const { imageUrl: exactImageUrl, source: photoSource, attribution } = useResolvedProductImage(product.product_id);
  const [imageFailed, setImageFailed] = useState(false);
  const fallbackImage = fallbackForCategory(product.primary_category, product.product_id, imageFailed ? 1 : 0);
  const imageUrl = imageFailed || !exactImageUrl ? fallbackImage : exactImageUrl;

const category = String(
  product.primary_category || product.category || product.secondary_category || ""
).toLowerCase();
const placeholder = category.includes("skin")
  ? { label: "Skincare", key: "skincare" }
  : category.includes("hair")
  ? { label: "Hair care", key: "hair" }
  : category.includes("body") || category.includes("bath")
  ? { label: "Body essentials", key: "bath" }
  : { label: "Beauty", key: "default" };

  const isSkincareProduct = String(product.primary_category || "").toLowerCase().includes("skin");
  const recommendationConcerns = parseList(product.ingredient_concerns);
  const detailIngredientPreview = (details?.detected_ingredients || []).slice(0, 8);
  const detectedIngredients = [...new Set(
    parseList(product.detected_ingredients)
      .flatMap((item) => String(item).split(","))
      .map((item) => item.trim().replace(/^['"]|['"]$/g, ""))
      .filter((item) => item && !/^(ingredients?|product|formula)\s*:?$/i.test(item))
  )].slice(0, 6);
  const positive = Math.max(
    0,
    Math.min(100, Number(product.positive_sentiment_pct || 0))
  );
  const negative = Math.max(
    0,
    Math.min(100, Number(product.negative_sentiment_pct || 0))
  );
  const score = Number(product.final_score || 0);
  const selectedIngredientInfo = selectedIngredient
  ? getIngredientInfo(selectedIngredient)
  : null;

  async function loadDetails() {
    if (details) {
      setShowDetails((previous) => !previous);
      return;
    }

    setDetailsLoading(true);
    setDetailsError("");

    try {
      const response = await fetch(
        apiUrl(`products/${encodeURIComponent(product.product_id)}`)
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Unable to load product details."
        );
      }

      setDetails(data.product);
      setShowDetails(true);
    } catch (error) {
      setDetailsError(
        error.message === "Failed to fetch"
          ? "Cannot connect to the product details service."
          : error.message
      );
    } finally {
      setDetailsLoading(false);
    }
  }

  return (
    <article className="recommendation-card">
      <div className="product-image-wrap">
        <img
          src={imageUrl}
          alt={exactImageUrl && !imageFailed ? `${product.product_name} product photo` : `${placeholder.label} category photo`}
          className="product-image"
          loading={index < 4 ? "eager" : "lazy"}
          fetchPriority={index < 4 ? "high" : "auto"}
          decoding="async"
          onError={() => setImageFailed(true)}
        />
        {attribution && exactImageUrl && !imageFailed ? (
          <a className="image-source-badge is-exact" href={attribution.source_url} target="_blank" rel="noreferrer">
            {photoSource} · {attribution.license}
          </a>
        ) : (
          <span className={`image-source-badge ${exactImageUrl && !imageFailed ? "is-exact" : "is-fallback"}`}>
            {exactImageUrl && !imageFailed ? photoSource : `${placeholder.label} photo`}
          </span>
        )}
      </div>
      <div className="recommendation-card-rank">
        <span className="rank-number">
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className="rank-label">
          {index === 0 ? "Top recommendation" : "Recommended match"}
        </span>
      </div>

      <div className="product-card-top">
        <span className="product-brand">{product.brand_name}</span>
        <span className="product-rating">
          <Star size={15} fill="currentColor" />
          {Number(product.rating || 0).toFixed(1)}
        </span>
      </div>

      <h3 className="product-name">{product.product_name}</h3>

      <div className="product-price-row">
        <p className="product-price">{formatPrice(product.price_inr)}</p>
        <span className="product-review-count">
          {Number(product.reviews || 0).toLocaleString("en-IN")} ratings
        </span>
      </div>

      <div className="model-score-panel">
        <div className="model-score-heading">
          <span>Recommendation match</span>
          <strong>{(score * 100).toFixed(1)}%</strong>
        </div>

        <div className="model-score-track">
          <div
            className="model-score-fill"
            style={{
              width: `${Math.min(100, Math.max(0, score * 100))}%`,
            }}
          />
        </div>
        <p>{product.recommendation_method || "Ranked using concern relevance, product features and available review insights."}</p>
      </div>

      <div className="sentiment-section" style={{ display: product.sentiment_available === false ? "none" : undefined }}>
        <div className="sentiment-heading">
          <span>Customer review sentiment</span>
          <span>
            {Number(product.review_count || 0).toLocaleString("en-IN")} analysed
          </span>
        </div>

        <div className="sentiment-track">
          <div
            className="sentiment-positive-fill"
            style={{ width: `${positive}%` }}
          />
          <div
            className="sentiment-negative-fill"
            style={{ width: `${negative}%` }}
          />
        </div>

        <div className="sentiment-legend">
          <span>
            <i className="sentiment-dot positive-dot" />
            Positive {positive.toFixed(1)}%
          </span>
          <span>
            <i className="sentiment-dot negative-dot" />
            Negative {negative.toFixed(1)}%
          </span>
        </div>
      </div>

      <div className="product-ingredients">
        <div className="product-section-label">
          <FlaskConical size={15} />
          {isSkincareProduct ? "Key detected ingredients" : "Ingredient list preview"}
        </div>

        <div className="product-ingredient-list">
  {detectedIngredients.length > 0 ? (
    detectedIngredients.map((ingredient) => isSkincareProduct ? (
      <button
        type="button"
        className={`product-ingredient-tag ingredient-clickable ${
          selectedIngredient === ingredient ? "active" : ""
        }`}
        key={ingredient}
        onClick={() =>
          setSelectedIngredient((previous) =>
            previous === ingredient ? "" : ingredient
          )
        }
      >
        {ingredient}
      </button>
    ) : (
      <span className="product-ingredient-tag" key={ingredient}>{ingredient}</span>
    ))
  ) : (
    <span>Ingredient information unavailable</span>
  )}
</div>
      {selectedIngredientInfo && (
  <div className="ingredient-insight-panel">
    <div className="ingredient-insight-top">
      <Sparkles size={17} />
      <span>INGREDIENT INSIGHT</span>
    </div>

    <h4>{selectedIngredient}</h4>

    <div className="ingredient-insight-meta">
      <span>{selectedIngredientInfo.category}</span>
      <span>{selectedIngredientInfo.role}</span>
    </div>

    <p>{selectedIngredientInfo.description}</p>

    <button
      type="button"
      className="ingredient-close"
      onClick={() => setSelectedIngredient("")}
    >
      Close insight
    </button>
  </div>
)}

    </div>

      <button
        type="button"
        className="details-button"
        onClick={loadDetails}
        disabled={detailsLoading}
        aria-expanded={showDetails}
        aria-controls={details ? `product-details-${product.product_id}` : undefined}
      >
        {detailsLoading
          ? "Loading details..."
          : showDetails
            ? "Hide product details"
            : details
              ? "View product details"
              : "Explore product details"}
        <ArrowRight size={16} />
      </button>

      {detailsError && (
        <p className="product-details-error" role="alert">
          {detailsError}
        </p>
      )}

      {details && (
        <div className="product-details-panel" id={`product-details-${product.product_id}`} hidden={!showDetails}>
          <div className="details-panel-heading">
            <Sparkles size={17} />
            <h4>Product information</h4>
          </div>

          <div className="details-info-grid">
            <div>
              <span>Brand</span>
              <strong>{details.brand_name || "Not available"}</strong>
            </div>

            <div>
              <span>Category</span>
              <strong>{details.primary_category || "Not available"}</strong>
            </div>

            <div>
              <span>Subcategory</span>
              <strong>{details.secondary_category || "Not available"}</strong>
            </div>

            <div>
              <span>Popularity</span>
              <strong>
                {Number(details.loves_count || 0).toLocaleString("en-IN")}
              </strong>
            </div>

            <div>
              <span>Product rating</span>
              <strong>
                {Number(details.rating || 0).toFixed(1)} / 5
              </strong>
            </div>

            <div>
              <span>Price</span>
              <strong>{formatPrice(details.price_inr)}</strong>
            </div>

            {details.size && <div>
              <span>Size</span>
              <strong>{details.size}</strong>
            </div>}
          </div>

          <div className="details-subsection">
            <h5>{isSkincareProduct ? "Key detected ingredients" : "Ingredient list preview"}</h5>
            <div className="product-ingredient-list">
              {detailIngredientPreview.length > 0 ? (
                detailIngredientPreview.map((ingredient) => (
                  <span className="product-ingredient-tag" key={ingredient}>
                    {ingredient}
                  </span>
                ))
              ) : (
                <span>No detected ingredients available.</span>
              )}
            </div>
            {details.ingredient_text && (
              <p className="product-full-ingredient-list">{details.ingredient_text}</p>
            )}
          </div>

          <div className="details-subsection">
            <h5>{isSkincareProduct ? "Associated skin concerns" : "Matched to your selected concerns"}</h5>
            <div className="product-ingredient-list">
              {(details.ingredient_concerns || []).length > 0 || recommendationConcerns.length > 0 ? (
                ((details.ingredient_concerns || []).length > 0 ? details.ingredient_concerns : recommendationConcerns).map((concern) => (
                  <span className="concern-detail-tag" key={concern}>
                    {concern}
                  </span>
                ))
              ) : (
                <span>No concern tags available for this product.</span>
              )}
            </div>
          </div>

          {details.ingredient_categories?.length > 0 && <div className="details-subsection">
            <h5>Ingredient categories</h5>
            <div className="product-ingredient-list">
              {(details.ingredient_categories || []).length > 0 ? (
                details.ingredient_categories.map((category) => (
                  <span className="concern-detail-tag" key={category}>
                    {category.replaceAll("_", " ")}
                  </span>
                ))
              ) : null}
            </div>
          </div>}

          {details.product_highlights?.length > 0 && (
            <div className="details-subsection">
              <h5>Product highlights</h5>
              <div className="product-ingredient-list">
                {details.product_highlights.map((highlight) => (
                  <span className="concern-detail-tag" key={highlight}>{highlight}</span>
                ))}
              </div>
            </div>
          )}

          {details.ingredients_missing && (
            <p className="product-details-note">
              Full ingredient information is unavailable for this product.
            </p>
          )}

          <p className="product-details-note">
            Ingredient associations are based on the available product dataset.
            They are informational and do not establish medical suitability.
          </p>
        </div>
      )}

      <p className="product-disclaimer">
        {product.sentiment_available === false
          ? "Hair and body matches use catalogue details and ratings; product suitability varies by person."
          : "Customer sentiment is based on analysed reviews and does not establish product efficacy or safety."}
      </p>
    </article>
  );
}


function SkinProfile() {
  const [careArea, setCareArea] = useState("skin");
  const concerns = concernsByArea[careArea];
  const [skinType, setSkinType] = useState("");
  const [selectedConcerns, setSelectedConcerns] = useState([]);
  const [budget, setBudget] = useState("");
  const [avoidedIngredients, setAvoidedIngredients] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function toggleConcern(concern) {
    setSelectedConcerns((previous) =>
      previous.includes(concern)
        ? previous.filter((item) => item !== concern)
        : [...previous, concern]
    );
  }

  function toggleIngredient(ingredient) {
    setAvoidedIngredients((previous) =>
      previous.includes(ingredient)
        ? previous.filter((item) => item !== ingredient)
        : [...previous, ingredient]
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    setRecommendations([]);

    const selectedBudget = budgets.find((item) => item.label === budget);

    const requestBody = {
      category: careAreas.find((area) => area.id === careArea)?.category,
      skin_type: careArea === "skin" ? skinType : null,
      skin_concerns: selectedConcerns,
      max_price_inr: selectedBudget?.max ?? null,
      avoid_ingredients: avoidedIngredients,
      top_n: 10,
    };

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      if (!response.ok) {
        const detail =
          typeof data.detail === "string"
            ? data.detail
            : data.detail?.message || "Unable to generate recommendations.";

        throw new Error(detail);
      }

      setRecommendations(data.recommendations || []);
      setSubmitted(true);
    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Cannot connect to SkinMatch AI. Please check that the backend is running."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  function resetProfile() {
    setSubmitted(false);
    setRecommendations([]);
    setError("");
  }

  return (
    <section className="profile-section" id="skin-profile">
      <div className="profile-container">
        <div className="profile-heading">
          <span className="section-eyebrow">
            YOUR PERSONALIZED EXPERIENCE
          </span>

          <h2>
            Care that fits
            <br />
            <span>your needs.</span>
          </h2>

          <p>
            Choose a care area, tell us what you want to address, and get a thoughtful product shortlist matched to your concerns and budget.
          </p>
        </div>

        {!submitted ? (
          <form className="profile-form" onSubmit={handleSubmit}>
            <div className="form-block">
              <div className="form-title">
                <span className="step-number">01</span>
                <div><h3>What would you like to care for?</h3><p>Choose an area to see relevant concerns and products.</p></div>
              </div>
              <div className="care-area-grid" role="group" aria-label="Care area">
                {careAreas.map((area) => (
                  <button key={area.id} type="button" className={`care-area-card ${careArea === area.id ? "selected" : ""}`} onClick={() => { setCareArea(area.id); setSelectedConcerns([]); }}>
                    <span className="care-area-title">{area.label}</span><span className="care-area-detail">{area.detail}</span>
                  </button>
                ))}
              </div>
            </div>

            {careArea === "skin" && <div className="form-block">
              <div className="form-title">
                <span className="step-number">02</span>
                <div>
                  <h3>What's your skin type?</h3>
                  <p>Select the option that best describes your skin.</p>
                </div>
              </div>

              <div className="skin-type-grid">
                {skinTypes.map((type) => (
                  <button
                    key={type}
                    type="button"
                    className={`selection-card ${
                      skinType === type ? "selected" : ""
                    }`}
                    onClick={() => setSkinType(type)}
                  >
                    {type}
                    {skinType === type && <Check size={16} />}
                  </button>
                ))}
              </div>
            </div>}

            <div className="form-block">
              <div className="form-title">
                <span className="step-number">{careArea === "skin" ? "03" : "02"}</span>
                <div>
                  <h3>What would you like to improve?</h3>
                  <p>Select as many as you like.</p>
                </div>
              </div>

              <div className="concern-grid">
                {concerns.map((concern) => (
                  <button
                    key={concern}
                    type="button"
                    className={`concern-chip ${
                      selectedConcerns.includes(concern) ? "selected" : ""
                    }`}
                    onClick={() => toggleConcern(concern)}
                  >
                    {selectedConcerns.includes(concern) && (
                      <Check size={14} />
                    )}
                    {concern}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-block">
              <div className="form-title">
                <span className="step-number">{careArea === "skin" ? "04" : "03"}</span>
                <div>
                  <h3>What's your budget?</h3>
                  <p>Choose your preferred maximum price per product.</p>
                </div>
              </div>

              <div className="budget-grid">
                {budgets.map((option) => (
                  <button
                    key={option.label}
                    type="button"
                    className={`selection-card ${
                      budget === option.label ? "selected" : ""
                    }`}
                    onClick={() => setBudget(option.label)}
                  >
                    {option.label}
                    {budget === option.label && <Check size={16} />}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-block">
              <div className="form-title">
                <span className="step-number">{careArea === "skin" ? "05" : "04"}</span>
                <div>
                  <h3>Any ingredients you'd like to avoid?</h3>
                  <p>
                    Optional. Select ingredients you prefer to exclude from
                    recommendations.
                  </p>
                </div>
              </div>

              <div className="concern-grid">
                {ingredients.map((ingredient) => (
                  <button
                    key={ingredient}
                    type="button"
                    className={`concern-chip ${
                      avoidedIngredients.includes(ingredient)
                        ? "selected"
                        : ""
                    }`}
                    onClick={() => toggleIngredient(ingredient)}
                  >
                    {avoidedIngredients.includes(ingredient) && (
                      <Check size={14} />
                    )}
                    {ingredient}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="profile-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="primary-button profile-submit"
              disabled={loading || selectedConcerns.length === 0}
            >
              {loading ? (
                <>
                  <LoaderCircle size={18} className="loading-icon" />
                  Finding your products...
                </>
              ) : (
                <>
                  Find my products <ArrowRight size={18} />
                </>
              )}
            </button>

            <p className="profile-disclaimer">
              SkinMatch AI provides product discovery information, not medical
              advice or a diagnosis. Your selected skin type is collected for
              your profile but is not currently used in product ranking.
            </p>
          </form>
        ) : (
          <div className="profile-results">
            <div className="profile-success">
              <div className="success-icon">
                <Sparkles size={28} />
              </div>

              <h3>Your recommendations are ready!</h3>

              <p>
                We found {recommendations.length} products for your {careAreas.find((area) => area.id === careArea)?.label.toLowerCase()} concerns, budget and ingredient preferences.
              </p>

              <div className="profile-summary">
                <div>
                  <strong>Care area</strong>
                  <span>{careAreas.find((area) => area.id === careArea)?.label}</span>
                </div>
                {careArea === "skin" && <div>
                  <strong>Skin type</strong>
                  <span>{skinType || "Not specified"}</span>
                </div>}

                <div>
                  <strong>Concerns</strong>
                  <span>{selectedConcerns.join(", ")}</span>
                </div>

                <div>
                  <strong>Budget</strong>
                  <span>{budget}</span>
                </div>

                <div>
                  <strong>Ingredients to avoid</strong>
                  <span>
                    {avoidedIngredients.length
                      ? avoidedIngredients.join(", ")
                      : "None specified"}
                  </span>
                </div>
              </div>
            </div>

            <div className="recommendation-heading">
              <span className="section-eyebrow">YOUR PRODUCT SHORTLIST</span>
              <h3>Products worth exploring.</h3>
              <p>
                Ranked using product features, concern relevance, ratings and
                available customer review sentiment.
              </p>
            </div>

            {recommendations.length ? (
              <div className="recommendation-grid">
                {recommendations.map((product, index) => (
                  <ProductCard
                    key={product.product_id}
                    product={product}
                    index={index}
                  />
                ))}
              </div>
            ) : (
              <p>No matching products were found. Try changing your filters.</p>
            )}

            <button
              type="button"
              className="secondary-button reset-button"
              onClick={resetProfile}
            >
              <ArrowLeft size={17} /> Edit my profile
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default SkinProfile;
