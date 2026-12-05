import { useState } from "react";
import { fallbackForCategory, useResolvedProductImage } from "./productImages";

function categoryLabel(category = "") {
  const value = String(category).toLowerCase();
  if (value.includes("skin")) return "Skincare";
  if (value.includes("hair")) return "Hair care";
  if (value.includes("makeup")) return "Makeup";
  if (value.includes("bath") || value.includes("body")) return "Body care";
  if (value.includes("fragrance")) return "Fragrance";
  return "Beauty";
}

// Product photo with a shimmer placeholder while the photo lookup or download
// is in progress. A matched photo fades in once loaded; when there is no photo
// (or it fails to load) the category illustration is shown instead, so a card
// never shows a broken image.
function ProductImage({ product, className = "", eager = false, showBadge = true }) {
  const { imageUrl: photoUrl, source, attribution, pending } = useResolvedProductImage(product.product_id);
  const fallback = fallbackForCategory(product.primary_category);
  const [failedUrl, setFailedUrl] = useState(null);
  const [loadedUrl, setLoadedUrl] = useState(null);

  const hasPhoto = Boolean(photoUrl) && failedUrl !== photoUrl;
  const src = hasPhoto ? photoUrl : fallback;
  const isLoaded = loadedUrl === src;
  const showShimmer = pending || !isLoaded;
  const label = categoryLabel(product.primary_category);

  return (
    <div className={`product-media ${className} ${hasPhoto ? "has-photo" : "has-illustration"} ${showShimmer ? "is-loading" : "is-ready"}`}>
      {showShimmer && <span className="product-media-shimmer" aria-hidden="true" />}
      {!pending && (
        <img
          key={src}
          src={src}
          alt={hasPhoto ? `${product.product_name} by ${product.brand_name}` : `${label} illustration`}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : "auto"}
          decoding="async"
          onLoad={() => setLoadedUrl(src)}
          onError={() => {
            if (hasPhoto) setFailedUrl(photoUrl);
            else setLoadedUrl(src);
          }}
        />
      )}
      {showBadge && !pending && (
        hasPhoto && attribution?.source_url ? (
          <a className="image-source-badge is-exact" href={attribution.source_url} target="_blank" rel="noreferrer">
            {source} · {attribution.license}
          </a>
        ) : (
          <span className={`image-source-badge ${hasPhoto ? "is-exact" : "is-fallback"}`}>
            {hasPhoto ? source : `${label} illustration`}
          </span>
        )
      )}
    </div>
  );
}

export default ProductImage;
