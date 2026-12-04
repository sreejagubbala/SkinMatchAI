"""Write an auditable image-coverage report for every catalogue product."""

import csv
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
IMAGE_MAP = ROOT / "frontend" / "src" / "productImages.js"
CATALOGUE = ROOT / "data" / "raw" / "product_info.csv"
REPORT = ROOT / "data" / "reports" / "product_image_coverage.csv"


def object_body(source: str, export_name: str) -> str:
    match = re.search(
        rf"export const {re.escape(export_name)} = \{{([\s\S]*?)\n\}};",
        source,
    )
    return match.group(1) if match else ""


def main() -> None:
    source = IMAGE_MAP.read_text(encoding="utf-8")
    local_map = dict(
        re.findall(r"\b(P\d+)\s*:\s*\"([^\"]+)\"", object_body(source, "PRODUCT_IMAGES"))
    )
    sephora_map = dict(
        re.findall(
            r"\"(P\d+)\"\s*:\s*\"([^\"]+)\"",
            object_body(source, "VERIFIED_PRODUCT_IMAGE_URLS"),
        )
    )
    attribution_map = object_body(source, "OPEN_BEAUTY_FACTS_ATTRIBUTION")
    open_beauty_ids = set(re.findall(r"\b(P\d+)\s*:", attribution_map))

    REPORT.parent.mkdir(parents=True, exist_ok=True)
    counts = {"static_exact": 0, "online_lookup": 0}
    with CATALOGUE.open(encoding="utf-8-sig", newline="") as source_file, REPORT.open(
        "w", encoding="utf-8-sig", newline=""
    ) as report_file:
        reader = csv.DictReader(source_file)
        fieldnames = [
            "product_id",
            "product_name",
            "brand_name",
            "category",
            "image_status",
            "image_source",
            "image_file_or_url",
            "license_note",
        ]
        writer = csv.DictWriter(report_file, fieldnames=fieldnames)
        writer.writeheader()

        for product in reader:
            product_id = product.get("product_id", "")
            if product_id in local_map:
                counts["static_exact"] += 1
                if product_id in open_beauty_ids:
                    source_name = "Open Beauty Facts community photo"
                    license_note = "CC BY-SA 3.0; linked attribution is shown on the card"
                else:
                    source_name = "Pre-existing local product photo"
                    license_note = "Original rights record not included; confirm before public reuse"
                status = "static exact product photo"
                image_location = local_map[product_id]
            elif product_id in sephora_map:
                counts["static_exact"] += 1
                source_name = "Cartpie Sephora sample image URL"
                license_note = "Sample permits research with attribution; photo redistribution rights unclear"
                status = "static product-ID match"
                image_location = sephora_map[product_id]
            else:
                counts["online_lookup"] += 1
                source_name = "Open Beauty Facts on-demand lookup"
                license_note = "Only a close brand and product-name match is used; otherwise a category illustration appears"
                status = "no bundled exact photo"
                image_location = ""

            writer.writerow(
                {
                    "product_id": product_id,
                    "product_name": product.get("product_name", ""),
                    "brand_name": product.get("brand_name", ""),
                    "category": product.get("primary_category", ""),
                    "image_status": status,
                    "image_source": source_name,
                    "image_file_or_url": image_location,
                    "license_note": license_note,
                }
            )

    print(f"Products checked: {counts['static_exact'] + counts['online_lookup']}")
    print(f"Bundled exact photo mappings: {counts['static_exact']}")
    print(f"Products requiring an on-demand lookup or fallback: {counts['online_lookup']}")
    print(f"Report: {REPORT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
