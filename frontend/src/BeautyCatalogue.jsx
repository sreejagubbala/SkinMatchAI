
import { useEffect, useState } from "react";
import { Search, ArrowRight, Star, X } from "lucide-react";
import { fallbackForCategory, useResolvedProductImage } from "./productImages";
import { apiUrl } from "./api";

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

function ProductDetails({ productId, onClose }) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      try {
        const response = await fetch(
          apiUrl(`products/${encodeURIComponent(productId)}`)
        );

        if (!response.ok) {
          throw new Error("Unable to load product information.");
        }

        const data = await response.json();

        if (active) {
          setProduct(data.product || data);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProduct();

    return () => {
      active = false;
    };
  }, [productId]);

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
        >
          <X size={20} />
        </button>

        {loading ? (
          <p>Loading product details...</p>
        ) : error ? (
          <p>{error}</p>
        ) : product ? (
          <>
            <span className="section-eyebrow">
              {product.primary_category}
            </span>

            <h2>{product.product_name}</h2>

            <p className="catalogue-detail-brand">
              {product.brand_name}
            </p>

            <div className="catalogue-detail-price">
              {formatPrice(product.price_inr)}
            </div>

            <p>
              <strong>Rating:</strong>{" "}
              {Number(product.rating || 0).toFixed(1)} / 5
            </p>

            <p>
              <strong>Reviews:</strong>{" "}
              {Number(product.reviews || 0).toLocaleString("en-IN")}
            </p>

            {product.highlights && (
              <div className="catalogue-detail-section">
                <h3>Product highlights</h3>
                <p>{String(product.highlights)}</p>
              </div>
            )}

            {product.ingredients && (
              <div className="catalogue-detail-section">
                <h3>Ingredients</h3>
                <p>{String(product.ingredients)}</p>
              </div>
            )}
          </>
        ) : null}
      </section>
    </div>
  );
}

function CatalogueProductCard({ product, productIndex, imageFailed, onImageError, onSelect }) {
  const fallbackImage = fallbackForCategory(product.primary_category, product.product_id, imageFailed ? 1 : 0);
  const { imageUrl: productPhoto, source: photoSource, attribution } = useResolvedProductImage(product.product_id);
  const imageUrl = imageFailed ? fallbackImage : productPhoto || fallbackImage;

  return (
    <article className="catalogue-card" key={product.product_id}>
      <div className="catalogue-card-image">
        <img
          src={imageUrl}
          alt={productPhoto && !imageFailed ? `${product.product_name} product photo` : `${product.primary_category} category photo`}
          loading={productIndex < 4 ? "eager" : "lazy"}
          fetchPriority={productIndex < 4 ? "high" : "auto"}
          decoding="async"
          onError={onImageError}
        />
        {attribution && productPhoto && !imageFailed ? (
          <a className="image-source-badge is-exact" href={attribution.source_url} target="_blank" rel="noreferrer">
            {photoSource} · {attribution.license}
          </a>
        ) : (
          <span className={`image-source-badge ${productPhoto && !imageFailed ? "is-exact" : "is-fallback"}`}>
            {productPhoto && !imageFailed ? photoSource : "Category photo"}
          </span>
        )}
      </div>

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

function BeautyCatalogue() {
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState([]);
  const [visibleCount, setVisibleCount] = useState(INITIAL_PRODUCTS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [imageErrors, setImageErrors] = useState({});

  // Load products whenever category or search changes.
  useEffect(() => {
    let active = true;

    async function loadProducts() {
      setLoading(true);
      setError("");
      setProducts([]);

      try {
        const params = new URLSearchParams({ limit: "100" });

        if (category) {
          params.set("category", category);
        }

        if (search.trim()) {
          params.set("search", search.trim());
        }

        const response = await fetch(`${apiUrl("products")}?${params}`);

        if (!response.ok) {
          throw new Error("Unable to load the product catalogue.");
        }

        const data = await response.json();

        if (active) {
          setProducts(data.products || []);
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProducts();

    return () => {
      active = false;
    };
  }, [category, search]);

  function updateCategory(nextCategory) {
    setCategory(nextCategory);
    setVisibleCount(INITIAL_PRODUCTS);
    setImageErrors({});
  }

  function updateSearch(nextSearch) {
    setSearch(nextSearch);
    setVisibleCount(INITIAL_PRODUCTS);
    setImageErrors({});
  }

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
            placeholder="Search products or brands..."
            value={search}
            onChange={(event) => updateSearch(event.target.value)}
            aria-label="Search products or brands"
          />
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
        <div className="catalogue-message">
          Finding your products...
        </div>
      ) : error ? (
        <div className="catalogue-message catalogue-error">
          {error}
        </div>
      ) : products.length === 0 ? (
        <div className="catalogue-message">
          No products found. Try another search or category.
        </div>
      ) : (
        <>
          <div className="catalogue-grid">
            {products.slice(0, visibleCount).map((product, productIndex) => (
              <CatalogueProductCard
                key={product.product_id}
                product={product}
                productIndex={productIndex}
                imageFailed={Boolean(imageErrors[product.product_id])}
                onImageError={() => setImageErrors((previous) => ({ ...previous, [product.product_id]: true }))}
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
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </section>
  );
}

export default BeautyCatalogue;
