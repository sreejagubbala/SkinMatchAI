
import { useCallback, useEffect, useState } from "react";
import { Search, ArrowRight, Star, X, RotateCcw, PackageSearch } from "lucide-react";
import ProductImage from "./ProductImage";
import { fetchJson } from "./api";

const INITIAL_PRODUCTS = 8;
const LOAD_MORE_COUNT = 8;

const CATEGORIES = [
  { label: "All beauty", value: "" },
  { label: "Skincare", value: "Skincare" },
  { label: "Hair care", value: "Hair" },
  { label: "Makeup", value: "Makeup" },
  { label: "Body essentials", value: "Bath & Body" },
  { label: "Fragrance", value: "Fragrance" },
];

const formatPrice = (price) => {
  if (price == null || !Number.isFinite(Number(price))) {
    return "Price unavailable";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(price));
};

function DetailsSkeleton() {
  return (
    <div className="catalogue-detail-skeleton" aria-hidden="true">
      <span className="skeleton-line is-short" />
      <span className="skeleton-line is-title" />
      <span className="skeleton-line is-medium" />
      <span className="skeleton-line" />
      <span className="skeleton-line" />
      <span className="skeleton-line is-medium" />
    </div>
  );
}

function ProductDetails({ productId, preview, onClose }) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    fetchJson(`products/${encodeURIComponent(productId)}`, { signal: controller.signal })
      .then((data) => setProduct(data?.product || data))
      .catch((err) => {
        if (err?.name !== "AbortError") setError(err.message || "Unable to load product information.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [productId]);

  // Close on Escape and keep the page behind the panel from scrolling.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  const shown = product || preview;
  const highlights = product?.product_highlights?.length
    ? product.product_highlights
    : null;
  const ingredientText = product?.ingredient_text || product?.ingredients;

  return (
    <div className="catalogue-detail-backdrop" onClick={onClose}>
      <section
        className="catalogue-detail-panel"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Product details"
      >
        <button
          type="button"
          className="catalogue-close"
          onClick={onClose}
          aria-label="Close product details"
          autoFocus
        >
          <X size={20} />
        </button>

        {shown && (
          <ProductImage product={shown} className="catalogue-detail-media" eager />
        )}

        {shown && (
          <>
            <span className="section-eyebrow">{shown.primary_category}</span>
            <h2>{shown.product_name}</h2>
            <p className="catalogue-detail-brand">{shown.brand_name}</p>

            <div className="catalogue-detail-stats">
              <div>
                <span>Price</span>
                <strong>{formatPrice(shown.price_inr)}</strong>
              </div>
              <div>
                <span>Rating</span>
                <strong>
                  <Star size={14} fill="currentColor" /> {Number(shown.rating || 0).toFixed(1)}
                  <small> / 5</small>
                </strong>
              </div>
              <div>
                <span>Reviews</span>
                <strong>{Number(shown.reviews || 0).toLocaleString("en-IN")}</strong>
              </div>
            </div>
          </>
        )}

        {loading ? (
          <DetailsSkeleton />
        ) : error ? (
          <p className="catalogue-detail-error" role="alert">{error}</p>
        ) : product ? (
          <>
            {(product.secondary_category || product.size) && (
              <dl className="catalogue-detail-facts">
                {product.secondary_category && (
                  <div><dt>Subcategory</dt><dd>{product.secondary_category}</dd></div>
                )}
                {product.size && (
                  <div><dt>Size</dt><dd>{product.size}</dd></div>
                )}
              </dl>
            )}

            {highlights ? (
              <div className="catalogue-detail-section">
                <h3>Product highlights</h3>
                <div className="product-ingredient-list">
                  {highlights.map((highlight) => (
                    <span className="concern-detail-tag" key={highlight}>{highlight}</span>
                  ))}
                </div>
              </div>
            ) : product.highlights ? (
              <div className="catalogue-detail-section">
                <h3>Product highlights</h3>
                <p>{String(product.highlights)}</p>
              </div>
            ) : null}

            {ingredientText && (
              <div className="catalogue-detail-section">
                <h3>Ingredients</h3>
                <p className="product-full-ingredient-list">{String(ingredientText)}</p>
              </div>
            )}
          </>
        ) : null}
      </section>
    </div>
  );
}

function CatalogueProductCard({ product, productIndex, onSelect }) {
  return (
    <article className="catalogue-card" style={{ "--card-index": productIndex % 8 }}>
      <button
        type="button"
        className="catalogue-card-image-button"
        onClick={onSelect}
        aria-label={`View details for ${product.product_name}`}
      >
        <ProductImage product={product} className="catalogue-card-image" eager={productIndex < 4} />
      </button>

      <div className="catalogue-card-content">
        <span className="catalogue-brand">{product.brand_name}</span>
        <h3>{product.product_name}</h3>
        <div className="catalogue-card-meta">
          <strong>{formatPrice(product.price_inr)}</strong>
          <span><Star size={14} fill="currentColor" />{Number(product.rating || 0).toFixed(1)}</span>
        </div>
        <button type="button" className="catalogue-details-button" onClick={onSelect}>
          Explore product
          <ArrowRight size={15} />
        </button>
      </div>
    </article>
  );
}

function CatalogueSkeleton({ count = INITIAL_PRODUCTS }) {
  return (
    <div className="catalogue-grid" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <div className="catalogue-card catalogue-card-skeleton" key={index}>
          <div className="catalogue-card-image is-loading">
            <span className="product-media-shimmer" />
          </div>
          <div className="catalogue-card-content">
            <span className="skeleton-line is-short" />
            <span className="skeleton-line" />
            <span className="skeleton-line is-medium" />
          </div>
        </div>
      ))}
    </div>
  );
}

function BeautyCatalogue() {
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState([]);
  const [visibleCount, setVisibleCount] = useState(INITIAL_PRODUCTS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [slow, setSlow] = useState(false);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // Wait for a pause in typing before searching.
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 350);
    return () => clearTimeout(timer);
  }, [search]);

  // Load products whenever category or search changes.
  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ limit: "100" });
    if (category) params.set("category", category);
    if (debouncedSearch) params.set("search", debouncedSearch);

    setLoading(true);
    setSlow(false);
    setError("");

    fetchJson(`products?${params}`, {
      signal: controller.signal,
      onSlow: () => setSlow(true),
    })
      .then((data) => setProducts(data?.products || []))
      .catch((err) => {
        if (err?.name === "AbortError") return;
        setProducts([]);
        setError(err.message || "Unable to load the product catalogue.");
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
          setSlow(false);
        }
      });

    return () => controller.abort();
  }, [category, debouncedSearch, reloadKey]);

  function updateCategory(nextCategory) {
    setCategory(nextCategory);
    setVisibleCount(INITIAL_PRODUCTS);
  }

  function updateSearch(nextSearch) {
    setSearch(nextSearch);
    setVisibleCount(INITIAL_PRODUCTS);
  }

  const selected = products.find((item) => item.product_id === selectedProduct);
  const closeDetails = useCallback(() => setSelectedProduct(null), []);

  return (
    <section className="beauty-catalogue" id="beauty-catalogue">

      {/* Catalogue introduction */}
      <div className="catalogue-heading">
        <span className="section-eyebrow">
          THE BEAUTY COLLECTION
        </span>

        <h2>
          Your beauty.
          <br />
          <span>One thoughtful destination.</span>
        </h2>

        <p>
          Explore skincare, hair care, makeup, body essentials
          and fragrances in one place.
        </p>
      </div>

      {/* Search and category filters */}
      <div className="catalogue-controls">

        <div className="catalogue-search">
          <Search size={19} />

          <input
            type="search"
            enterKeyHint="search"
            placeholder="Search products or brands..."
            value={search}
            onChange={(event) => updateSearch(event.target.value)}
            aria-label="Search products or brands"
          />
          {search && (
            <button
              type="button"
              className="catalogue-search-clear"
              onClick={() => updateSearch("")}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div
          className="catalogue-filters"
          aria-label="Product categories"
        >
          {CATEGORIES.map((item) => (
            <button
              type="button"
              key={item.label}
              className={`catalogue-filter ${
                category === item.value ? "active" : ""
              }`}
              aria-pressed={category === item.value}
              onClick={() => updateCategory(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Collection heading - no product count */}
      <div className="catalogue-results-heading">
        <div>
          <span className="section-eyebrow">
            {category || "ALL CATEGORIES"}
          </span>

          <h3>Discover your next favorite.</h3>
        </div>
      </div>

      {/* Product loading, errors and cards */}
      {loading ? (
        <div aria-live="polite" aria-busy="true">
          <p className="catalogue-status">
            {slow
              ? "Waking up the catalogue service. The first load can take up to a minute…"
              : "Finding your products…"}
          </p>
          <CatalogueSkeleton />
        </div>
      ) : error ? (
        <div className="catalogue-message catalogue-error" role="alert">
          <PackageSearch size={30} strokeWidth={1.5} />
          <strong>We couldn't load the collection.</strong>
          <p>{error}</p>
          <button type="button" className="catalogue-retry" onClick={() => setReloadKey((key) => key + 1)}>
            <RotateCcw size={15} /> Try again
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="catalogue-message">
          <PackageSearch size={30} strokeWidth={1.5} />
          <strong>No products found.</strong>
          <p>Try another search term or category.</p>
          {(search || category) && (
            <button type="button" className="catalogue-retry" onClick={() => { updateSearch(""); updateCategory(""); }}>
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="catalogue-grid">
            {products.slice(0, visibleCount).map((product, productIndex) => (
              <CatalogueProductCard
                key={product.product_id}
                product={product}
                productIndex={productIndex}
                onSelect={() => setSelectedProduct(product.product_id)}
              />
            ))}
          </div>

          {/* Load more products */}
          {products.length > visibleCount && (
            <div className="catalogue-load-more">
              <button
                type="button"
                onClick={() =>
                  setVisibleCount((count) => count + LOAD_MORE_COUNT)
                }
              >
                Discover more
                <ArrowRight size={16} />
              </button>
            </div>
          )}
        </>
      )}

      <p className="catalogue-note">
        Product prices are approximate INR conversions.
        Product availability and prices may vary.
      </p>

      {/* Product details modal */}
      {selectedProduct && (
        <ProductDetails
          productId={selectedProduct}
          preview={selected}
          onClose={closeDetails}
        />
      )}
    </section>
  );
}

export default BeautyCatalogue;
