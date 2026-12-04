# Product image sources and licensing

## Image coverage in this copy

- The catalogue contains 8,494 products.
- The project retains all 13 pre-existing local product photos. Their original licensing records were not included, so confirm reuse rights before public redistribution.
- One verified photo was added for Briogeo **Farewell Frizz Blow Dry Perfection Heat Protectant Cream** (catalogue ID `P411359`, barcode `0787790794998`). It is a community-submitted package photo from [Open Beauty Facts](https://world.openbeautyfacts.org/product/0787790794998), saved locally as `frontend/public/product-images/P411359.jpg` under CC BY-SA 3.0. Its in-card source badge links to the record and names the license.
- The Cartpie Sephora research sample maps 157 product IDs to Sephora-hosted image URLs. These URLs are enabled in local development. Production builds leave them disabled unless `VITE_ENABLE_SEPHORA_RESEARCH_IMAGES=true` is set after image rights are confirmed. The sample README permits evaluation and research with attribution, but does not clearly license the underlying Sephora photos.
- Products without one of those 171 static product-specific photos are checked on demand against Open Beauty Facts. A result is used only when the brand matches and the product name has a close match. Results are linked to their source product record and labelled `CC BY-SA 3.0`.
- The on-demand check only runs for products currently shown in a card. Its total match count depends on Open Beauty Facts availability and cannot be known from this offline project copy. The full 8,494-row audit is in [`data/reports/product_image_coverage.csv`](data/reports/product_image_coverage.csv); regenerate it with `python scripts/check_image_coverage.py`. When no close result is available, the project shows a locally authored category illustration. These category illustrations are not photos of the named products.

## Attribution and caveats

Open Beauty Facts is a community-maintained cosmetics database. Its project describes its product photographs as CC BY-SA; the image badge links to the source product record. Packaging can include trademarks or artwork with separate rights. See the [Open Beauty Facts project](https://github.com/openfoodfacts/openbeautyfacts), its [API guide for cosmetics](https://github.com/openfoodfacts/openfoodfacts-server/blob/main/docs/api/tutorials/scanning-cosmetics-pet-food-and-other-products.md), and the [Open Beauty Facts image-license overview](https://wiki.openfoodfacts.org/images/e/ed/OpenBeautyFacts.pdf).

Dataset attribution: Cartpie, “Sephora dataset: 1,000 products, US and Canada (free sample),” collected 2026-11-13; used for non-commercial evaluation/research. SkinMatch AI is not affiliated with Sephora.

Before a public or commercial release, replace the Sephora URLs and any local photos with assets whose rights are documented. Keep required attribution and share-alike terms for Open Beauty Facts images.
