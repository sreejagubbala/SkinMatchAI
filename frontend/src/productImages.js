import { useEffect, useState } from "react";
import { apiUrl } from "./api";

export const PRODUCT_IMAGES = {
  P439055: "/product-images/P439055.png",
  P481739: "/product-images/P481739.png",
  P476415: "/product-images/P476415.png",
  P503913: "/product-images/P503913.webp",
  P503197: "/product-images/P503197.jpg",
  P445832: "/product-images/P445832.jpg",
  P504042: "/product-images/P504042.jpg",
  P504001: "/product-images/P504001.jpg",
  P503657: "/product-images/P503657.jpg",
  P504007: "/product-images/P504007.jpg",
  P503690: "/product-images/P503690.jpg",
  P503668: "/product-images/P503668.png",
  P502169: "/product-images/P502169.webp",
  P411359: "/product-images/P411359.jpg"
};

export const OPEN_BEAUTY_FACTS_ATTRIBUTION = {
  P411359: {
    source_name: "Open Beauty Facts",
    source_url: "https://world.openbeautyfacts.org/product/0787790794998",
    license: "CC BY-SA 3.0",
  },
};

// Sephora-hosted research images are available in local development. A hosted
// production build requires an explicit opt-in after image rights are cleared.
const SEPHORA_RESEARCH_IMAGES_ENABLED =
  import.meta.env.DEV || import.meta.env.VITE_ENABLE_SEPHORA_RESEARCH_IMAGES === "true";

// Category photos used when no verified product photo is available. They show
// typical products of the category, not the exact brand item. Each category has
// several photos so that cards look different. Photos are from Pexels under the
// Pexels License: https://www.pexels.com/license/
export const CATEGORY_FALLBACKS = {
  skincare: [
    "/product-images/category-skincare-1.jpg",
    "/product-images/category-skincare-2.jpg",
    "/product-images/category-skincare-3.jpg",
    "/product-images/category-skincare-4.jpg",
    "/product-images/category-skincare-5.jpg",
    "/product-images/category-skincare-6.jpg",
  ],
  hair: [
    "/product-images/category-hair-1.jpg",
    "/product-images/category-hair-2.jpg",
    "/product-images/category-hair-3.jpg",
    "/product-images/category-hair-4.jpg",
    "/product-images/category-hair-5.jpg",
  ],
  makeup: [
    "/product-images/category-makeup-1.jpg",
    "/product-images/category-makeup-2.jpg",
    "/product-images/category-makeup-3.jpg",
    "/product-images/category-makeup-4.jpg",
    "/product-images/category-makeup-5.jpg",
    "/product-images/category-makeup-6.jpg",
  ],
  body: [
    "/product-images/category-body-1.jpg",
    "/product-images/category-body-2.jpg",
    "/product-images/category-body-3.jpg",
    "/product-images/category-body-4.jpg",
    "/product-images/category-body-5.jpg",
    "/product-images/category-body-6.jpg",
  ],
  fragrance: [
    "/product-images/category-fragrance-1.jpg",
    "/product-images/category-fragrance-2.jpg",
    "/product-images/category-fragrance-3.jpg",
    "/product-images/category-fragrance-4.jpg",
    "/product-images/category-fragrance-5.jpg",
    "/product-images/category-fragrance-6.jpg",
  ],
  beauty: [
    "/product-images/category-beauty-1.jpg",
    "/product-images/category-beauty-2.jpg",
    "/product-images/category-beauty-3.jpg",
    "/product-images/category-beauty-4.jpg",
    "/product-images/category-beauty-5.jpg",
    "/product-images/category-beauty-6.jpg",
  ],
};

function categoryKey(category = "") {
  const value = String(category).toLowerCase();
  if (value.includes("skin")) return "skincare";
  if (value.includes("hair")) return "hair";
  if (value.includes("makeup") || value.includes("tool") || value.includes("brush")) return "makeup";
  if (value.includes("bath") || value.includes("body")) return "body";
  if (value.includes("fragrance") || value.includes("perfume")) return "fragrance";
  return "beauty";
}

export function categoryPhotosFor(category = "") {
  return CATEGORY_FALLBACKS[categoryKey(category)];
}

function hashProductId(productId = "") {
  let hash = 2166136261;
  const value = String(productId);
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b) >>> 0;
  hash ^= hash >>> 13;
  hash = Math.imul(hash, 0xc2b2ae35) >>> 0;
  hash ^= hash >>> 16;
  return hash >>> 0;
}

// Pick one category photo per product. The same product always gets the same
// photo, but neighbours in a category get different photos.
export function fallbackForCategory(category = "", productId = "", offset = 0) {
  const photos = categoryPhotosFor(category);
  const index = (hashProductId(productId) + offset) % photos.length;
  return photos[index];
}


// Exact product-ID matches from the Cartpie research sample (remote Sephora image URLs).
export const VERIFIED_PRODUCT_IMAGE_URLS = {
  "P500629": "https://www.sephora.com/productimages/sku/s2567923-main-zoom.jpg?imwidth=270",
  "P465304": "https://www.sephora.com/productimages/sku/s397323-main-zoom.jpg?imwidth=270",
  "P500420": "https://www.sephora.com/productimages/sku/s2578250-main-zoom.jpg?imwidth=270",
  "P408218": "https://www.sephora.com/productimages/sku/s2217511-main-zoom.jpg?imwidth=270",
  "P503681": "https://www.sephora.com/productimages/sku/s2641751-main-zoom.jpg?imwidth=270",
  "P460549": "https://www.sephora.com/productimages/sku/s2374684-main-zoom.jpg?imwidth=270&pb=clean-at-sephora",
  "P446343": "https://www.sephora.com/productimages/sku/s2208452-main-zoom.jpg?imwidth=270&pb=clean-planet-aware",
  "P461429": "https://www.sephora.com/productimages/sku/s2379097-main-zoom.jpg?imwidth=270&pb=clean-planet-aware",
  "P280564": "https://www.sephora.com/productimages/sku/s1270073-main-zoom.jpg?imwidth=270",
  "P479831": "https://www.sephora.com/productimages/sku/s2556868-main-zoom.jpg?imwidth=270&pb=allure-2024-bestofbeauty",
  "P500852": "https://www.sephora.com/productimages/sku/s2605111-main-zoom.jpg?imwidth=270",
  "P257900": "https://www.sephora.com/productimages/sku/s1001098-main-zoom.jpg?imwidth=270",
  "P270302": "https://www.sephora.com/productimages/sku/s1284710-main-zoom.jpg?imwidth=270",
  "P168609": "https://www.sephora.com/productimages/sku/s860312-main-zoom.jpg?imwidth=270",
  "P12539": "https://www.sephora.com/productimages/sku/s274555-main-zoom.jpg?imwidth=270",
  "P479695": "https://www.sephora.com/productimages/sku/s2403681-main-zoom.jpg?imwidth=270",
  "P434104": "https://www.sephora.com/productimages/sku/s2419786-main-zoom.jpg?imwidth=270",
  "P458268": "https://www.sephora.com/productimages/sku/s2801371-main-zoom.jpg?imwidth=270",
  "P434002": "https://www.sephora.com/productimages/sku/s2841278-main-zoom.jpg?imwidth=270",
  "P468347": "https://www.sephora.com/productimages/sku/s2420503-main-zoom.jpg?imwidth=270",
  "P503729": "https://www.sephora.com/productimages/sku/s2643377-main-zoom.jpg?imwidth=270",
  "P505335": "https://www.sephora.com/productimages/sku/s2656452-main-zoom.jpg?imwidth=270",
  "P404358": "https://www.sephora.com/productimages/sku/s1773183-main-zoom-1.jpg?imwidth=270&pb=clean-at-sephora",
  "P223704": "https://www.sephora.com/productimages/sku/s1123116-main-zoom.jpg?imwidth=270",
  "P469070": "https://www.sephora.com/productimages/sku/s2446581-main-zoom.jpg?imwidth=270",
  "P469074": "https://www.sephora.com/productimages/sku/s2437275-main-zoom.jpg?imwidth=270",
  "P501976": "https://www.sephora.com/productimages/sku/s2592442-main-zoom.jpg?imwidth=270",
  "P469053": "https://www.sephora.com/productimages/sku/s2446557-main-zoom.jpg?imwidth=270",
  "P472025": "https://www.sephora.com/productimages/sku/s2463099-main-zoom.jpg?imwidth=270&pb=clean-planet-aware",
  "P472022": "https://www.sephora.com/productimages/sku/s2463081-main-zoom.jpg?imwidth=270&pb=clean-planet-aware",
  "P504051": "https://www.sephora.com/productimages/sku/s2836625-main-zoom.jpg?imwidth=270",
  "P502013": "https://www.sephora.com/productimages/sku/s2553188-main-zoom.jpg?imwidth=270",
  "P386816": "https://www.sephora.com/productimages/sku/s1593730-main-zoom.jpg?imwidth=270",
  "P449122": "https://www.sephora.com/productimages/sku/s2267797-main-zoom.jpg?imwidth=270",
  "P440915": "https://www.sephora.com/productimages/sku/s2175099-main-zoom.jpg?imwidth=270",
  "P457662": "https://www.sephora.com/productimages/sku/s2320216-main-zoom.jpg?imwidth=270",
  "P423264": "https://www.sephora.com/productimages/sku/s1985217-main-zoom.jpg?imwidth=270",
  "P480163": "https://www.sephora.com/productimages/sku/s2553287-main-zoom-1.jpg?imwidth=270",
  "P41391": "https://www.sephora.com/productimages/sku/s1082684-main-zoom.jpg?imwidth=270",
  "P474825": "https://www.sephora.com/productimages/sku/s2496420-main-zoom.jpg?imwidth=270",
  "P429007": "https://www.sephora.com/productimages/sku/s2031326-main-zoom.jpg?imwidth=270",
  "P457894": "https://www.sephora.com/productimages/sku/s2317659-main-zoom.jpg?imwidth=270&pb=clean-at-sephora",
  "P501984": "https://www.sephora.com/productimages/sku/s2619815-main-zoom.jpg?imwidth=270&pb=clean-at-sephora",
  "P505174": "https://www.sephora.com/productimages/sku/s2674232-main-zoom.jpg?imwidth=270",
  "P428416": "https://www.sephora.com/productimages/sku/s2042794-main-zoom.jpg?imwidth=270&pb=clean-at-sephora",
  "P459141": "https://www.sephora.com/productimages/sku/s2328359-main-zoom.jpg?imwidth=270&pb=clean-at-sephora",
  "P480444": "https://www.sephora.com/productimages/sku/s2553949-main-zoom.jpg?imwidth=270&pb=clean-at-sephora",
  "P85225585": "https://www.sephora.com/productimages/sku/s2385169-main-zoom.jpg?imwidth=270",
  "P73124556": "https://www.sephora.com/productimages/sku/s2268597-main-zoom.jpg?imwidth=270",
  "P500061": "https://www.sephora.com/productimages/sku/s2563526-main-zoom.jpg?imwidth=270",
  "P504890": "https://www.sephora.com/productimages/sku/s3040805-main-zoom.jpg?imwidth=270",
  "P500777": "https://www.sephora.com/productimages/sku/s2594489-main-zoom.jpg?imwidth=270&pb=clean-at-sephora",
  "P436353": "https://www.sephora.com/productimages/sku/s2129856-main-zoom.jpg?imwidth=270&pb=clean-at-sephora",
  "P448192": "https://www.sephora.com/productimages/sku/s2258507-main-zoom.jpg?imwidth=270&pb=clean-at-sephora",
  "P481704": "https://www.sephora.com/productimages/sku/s2551190-main-zoom.jpg?imwidth=270&pb=clean-at-sephora",
  "P385017": "https://www.sephora.com/productimages/sku/s1593052-main-zoom.jpg?imwidth=270",
  "P433648": "https://www.sephora.com/productimages/sku/s2126217-main-zoom.jpg?imwidth=270",
  "P503068": "https://www.sephora.com/productimages/sku/s2633261-main-zoom.jpg?imwidth=270",
  "P469211": "https://www.sephora.com/productimages/sku/s2640357-main-zoom.jpg?imwidth=270&pb=clean-planet-aware",
  "P460516": "https://www.sephora.com/productimages/sku/s2371516-main-zoom.jpg?imwidth=270&pb=clean-planet-aware",
  "P471239": "https://www.sephora.com/productimages/sku/s3000775-main-zoom.jpg?imwidth=270",
  "P416938": "https://www.sephora.com/productimages/sku/s1915537-main-zoom.jpg?imwidth=270",
  "P430124": "https://www.sephora.com/productimages/sku/s2510287-main-zoom.jpg?imwidth=270",
  "P379096": "https://www.sephora.com/productimages/sku/s1500826-main-zoom.jpg?imwidth=270",
  "P415643": "https://www.sephora.com/productimages/sku/s1892983-main-zoom.jpg?imwidth=270",
  "P461220": "https://www.sephora.com/productimages/sku/s2380368-main-zoom.jpg?imwidth=270",
  "P484045": "https://www.sephora.com/productimages/sku/s2579076-main-zoom.jpg?imwidth=270",
  "P429716": "https://www.sephora.com/productimages/sku/s2067072-main-zoom.jpg?imwidth=270",
  "P419625": "https://www.sephora.com/productimages/sku/s1947324-main-zoom.jpg?imwidth=270",
  "P479725": "https://www.sephora.com/productimages/sku/s2551208-main-zoom.jpg?imwidth=270",
  "P480308": "https://www.sephora.com/productimages/sku/s2512572-main-zoom.jpg?imwidth=270&pb=allure-2022-bestofbeauty-badge",
  "P482681": "https://www.sephora.com/productimages/sku/s2582260-main-zoom.jpg?imwidth=270",
  "P96811": "https://www.sephora.com/productimages/sku/s826859-main-zoom.jpg?imwidth=270",
  "P482683": "https://www.sephora.com/productimages/sku/s2553154-main-zoom.jpg?imwidth=270",
  "P479847": "https://www.sephora.com/productimages/sku/s2547255-main-zoom.jpg?imwidth=270&pb=clean-at-sephora",
  "P502197": "https://www.sephora.com/productimages/sku/s2607919-main-zoom.jpg?imwidth=270&pb=allure-2023-bestofbeauty-badge",
  "P434413": "https://www.sephora.com/productimages/sku/s2127009-main-zoom.jpg?imwidth=270",
  "P434441": "https://www.sephora.com/productimages/sku/s2127496-main-zoom.jpg?imwidth=270",
  "P472042": "https://www.sephora.com/productimages/sku/s2464659-main-zoom.jpg?imwidth=270",
  "P434452": "https://www.sephora.com/productimages/sku/s2127603-main-zoom.jpg?imwidth=270",
  "P461178": "https://www.sephora.com/productimages/sku/s2601482-main-zoom.jpg?imwidth=270&pb=clean-at-sephora",
  "P482696": "https://www.sephora.com/productimages/sku/s2569820-main-zoom.jpg?imwidth=270",
  "P454941": "https://www.sephora.com/productimages/sku/s2748150-main-zoom.jpg?imwidth=270",
  "P464785": "https://www.sephora.com/productimages/sku/s2369601-main-zoom.jpg?imwidth=270&pb=clean-planet-aware",
  "P468193": "https://www.sephora.com/productimages/sku/s2424786-main-zoom.jpg?imwidth=270",
  "P444968": "https://www.sephora.com/productimages/sku/s2540797-main-zoom.jpg?imwidth=270",
  "P440491": "https://www.sephora.com/productimages/sku/s2184968-main-zoom.jpg?imwidth=270",
  "P440493": "https://www.sephora.com/productimages/sku/s2185312-main-zoom.jpg?imwidth=270",
  "P502966": "https://www.sephora.com/productimages/sku/s2512788-main-zoom.jpg?imwidth=270&pb=clean-at-sephora",
  "P455842": "https://www.sephora.com/productimages/sku/s2336220-main-zoom.jpg?imwidth=270",
  "P455838": "https://www.sephora.com/productimages/sku/s2336261-main-zoom.jpg?imwidth=270",
  "P474351": "https://www.sephora.com/productimages/sku/s2498533-main-zoom.jpg?imwidth=270",
  "P474350": "https://www.sephora.com/productimages/sku/s2498525-main-zoom.jpg?imwidth=270",
  "P505029": "https://www.sephora.com/productimages/sku/s2656338-main-zoom.jpg?imwidth=270",
  "P412115": "https://www.sephora.com/productimages/sku/s1872852-main-zoom.jpg?imwidth=270",
  "P425012": "https://www.sephora.com/productimages/sku/s2030575-main-zoom.jpg?imwidth=270",
  "P427328": "https://www.sephora.com/productimages/sku/s2030641-main-zoom.jpg?imwidth=270",
  "P455866": "https://www.sephora.com/productimages/sku/s2325777-main-zoom.jpg?imwidth=270",
  "P4010": "https://www.sephora.com/productimages/sku/s2835833-main-zoom.jpg?imwidth=270",
  "P504202": "https://www.sephora.com/productimages/sku/s2647022-main-zoom.jpg?imwidth=270",
  "P448503": "https://www.sephora.com/productimages/sku/s2245934-main-zoom.jpg?imwidth=270",
  "P504068": "https://www.sephora.com/productimages/sku/s2653509-main-zoom.jpg?imwidth=270",
  "P444024": "https://www.sephora.com/productimages/sku/s2204568-main-zoom.jpg?imwidth=270",
  "P381768": "https://www.sephora.com/productimages/sku/s2894616-main-zoom.jpg?imwidth=270",
  "P469883": "https://www.sephora.com/productimages/sku/s2894509-main-zoom.jpg?imwidth=270",
  "P466143": "https://www.sephora.com/productimages/sku/s2396265-main-zoom.jpg?imwidth=270",
  "P461665": "https://www.sephora.com/productimages/sku/s2380764-main-zoom.jpg?imwidth=270",
  "P482710": "https://www.sephora.com/productimages/sku/s2547966-main-zoom.jpg?imwidth=270",
  "P461923": "https://www.sephora.com/productimages/sku/s2380749-main-zoom.jpg?imwidth=270",
  "P469093": "https://www.sephora.com/productimages/sku/s2438737-main-zoom.jpg?imwidth=270",
  "P481140": "https://www.sephora.com/productimages/sku/s2539344-main-zoom-1.jpg?imwidth=270&pb=best-of-beauty-2026",
  "P469157": "https://www.sephora.com/productimages/sku/s2438794-main-zoom.jpg?imwidth=270",
  "P469199": "https://www.sephora.com/productimages/sku/s2438380-main-zoom.jpg?imwidth=270",
  "P504624": "https://www.sephora.com/productimages/sku/s2654788-main-zoom-1.jpg?imwidth=270",
  "P455865": "https://www.sephora.com/productimages/sku/s2319838-main-zoom.jpg?imwidth=270",
  "P466426": "https://www.sephora.com/productimages/sku/s2403632-main-zoom.jpg?imwidth=270",
  "P502051": "https://www.sephora.com/productimages/sku/s2612109-main-zoom.jpg?imwidth=270",
  "P479340": "https://www.sephora.com/productimages/sku/s2531762-main-zoom.jpg?imwidth=270&pb=clean-at-sephora",
  "P392607": "https://www.sephora.com/productimages/sku/s1684869-main-zoom.jpg?imwidth=270",
  "P504015": "https://www.sephora.com/productimages/sku/s2629517-main-zoom.jpg?imwidth=270",
  "P428063": "https://www.sephora.com/productimages/sku/s2052504-main-zoom.jpg?imwidth=270",
  "P483122": "https://www.sephora.com/productimages/sku/s2523314-main-zoom.jpg?imwidth=270",
  "P313020": "https://www.sephora.com/productimages/sku/s2290260-main-zoom.jpg?imwidth=270&pb=2023-03-sephora-value-2023",
  "P417916": "https://www.sephora.com/productimages/sku/s2290104-main-zoom.jpg?imwidth=270&pb=2023-03-sephora-value-2023",
  "P455648": "https://www.sephora.com/productimages/sku/s2290187-main-zoom.jpg?imwidth=270&pb=2023-03-sephora-value-2023",
  "P403632": "https://www.sephora.com/productimages/sku/s2290245-main-zoom.jpg?imwidth=270&pb=allure-2022-bestofbeauty-badge",
  "P455662": "https://www.sephora.com/productimages/sku/s2290021-main-zoom.jpg?imwidth=270&pb=2023-03-sephora-value-2023",
  "P504417": "https://www.sephora.com/productimages/sku/s2563070-main-zoom.jpg?imwidth=270&pb=clean-at-sephora",
  "P471097": "https://www.sephora.com/productimages/sku/s2457257-main-zoom.jpg?imwidth=270",
  "P442844": "https://www.sephora.com/productimages/sku/s2218212-main-zoom.jpg?imwidth=270&pb=clean-planet-aware",
  "P447536": "https://www.sephora.com/productimages/sku/s2468403-main-zoom.jpg?imwidth=270&pb=clean-at-sephora",
  "P402942": "https://www.sephora.com/productimages/sku/s1771302-main-zoom.jpg?imwidth=270",
  "P476414": "https://www.sephora.com/productimages/sku/s2479822-main-zoom.jpg?imwidth=270&pb=clean-at-sephora",
  "P309306": "https://www.sephora.com/productimages/sku/s1881408-main-zoom.jpg?imwidth=270&pb=clean-at-sephora",
  "P504219": "https://www.sephora.com/productimages/sku/s2588796-main-zoom.jpg?imwidth=270&pb=clean-at-sephora",
  "P466155": "https://www.sephora.com/productimages/sku/s2406858-main-zoom.jpg?imwidth=270&pb=clean-at-sephora",
  "P479352": "https://www.sephora.com/productimages/sku/s2845212-main-zoom.jpg?imwidth=270&pb=clean-at-sephora",
  "P504506": "https://www.sephora.com/productimages/sku/s2845220-main-zoom.jpg?imwidth=270&pb=clean-at-sephora",
  "P480633": "https://www.sephora.com/productimages/sku/s2483253-main-zoom.jpg?imwidth=270&pb=clean-at-sephora",
  "P446942": "https://www.sephora.com/productimages/sku/s2259992-main-zoom.jpg?imwidth=270&pb=clean-at-sephora",
  "P467655": "https://www.sephora.com/productimages/sku/s2425098-main-zoom.jpg?imwidth=270&pb=clean-at-sephora",
  "P481170": "https://www.sephora.com/productimages/sku/s2537504-main-zoom.jpg?imwidth=270",
  "P425608": "https://www.sephora.com/productimages/sku/s1789635-main-zoom.jpg?imwidth=270",
  "P441854": "https://www.sephora.com/productimages/sku/s2216745-main-zoom.jpg?imwidth=270",
  "P442763": "https://www.sephora.com/productimages/sku/s2192953-main-zoom.jpg?imwidth=270",
  "P381306": "https://www.sephora.com/productimages/sku/s1704410-main-zoom.jpg?imwidth=270",
  "P473011": "https://www.sephora.com/productimages/sku/s2473122-main-zoom.jpg?imwidth=270&pb=clean-at-sephora",
  "P455378": "https://www.sephora.com/productimages/sku/s2566602-main-zoom.jpg?imwidth=270",
  "P477738": "https://www.sephora.com/productimages/sku/s2480689-main-zoom.jpg?imwidth=270",
  "P455871": "https://www.sephora.com/productimages/sku/s2338507-main-zoom.jpg?imwidth=270",
  "P455002": "https://www.sephora.com/productimages/sku/s2329811-main-zoom.jpg?imwidth=270",
  "P468718": "https://www.sephora.com/productimages/sku/s2436715-main-zoom.jpg?imwidth=270",
  "P455593": "https://www.sephora.com/productimages/sku/s2317956-main-zoom.jpg?imwidth=270",
  "P474131": "https://www.sephora.com/productimages/sku/s2471001-main-zoom.jpg?imwidth=270",
  "P480647": "https://www.sephora.com/productimages/sku/s2540888-main-zoom.jpg?imwidth=270",
  "P481185": "https://www.sephora.com/productimages/sku/s2558807-main-zoom.jpg?imwidth=270",
  "P481183": "https://www.sephora.com/productimages/sku/s2558781-main-zoom.jpg?imwidth=270"
};

export function exactProductImageFor(productId) {
  const localImage = PRODUCT_IMAGES[productId];
  if (localImage) return localImage;

  const remoteImage = SEPHORA_RESEARCH_IMAGES_ENABLED
    ? VERIFIED_PRODUCT_IMAGE_URLS[productId]
    : null;
  if (!remoteImage) return null;

  try {
    const imageUrl = new URL(remoteImage);
    if (imageUrl.hostname === "www.sephora.com") {
      imageUrl.searchParams.set("imwidth", "640");
    }
    return imageUrl.toString();
  } catch {
    return remoteImage;
  }
}

export function productImageSourceFor(productId) {
  if (OPEN_BEAUTY_FACTS_ATTRIBUTION[productId]) return "Open Beauty Facts";
  if (PRODUCT_IMAGES[productId]) return "Local product photo";
  if (SEPHORA_RESEARCH_IMAGES_ENABLED && VERIFIED_PRODUCT_IMAGE_URLS[productId]) return "ID-matched photo";
  return null;
}
// Try an attributed, high-confidence community match for products without a
// local or product-ID image. A category illustration remains the last resort.
export function useResolvedProductImage(productId) {
  const exactUrl = exactProductImageFor(productId);
  const exactSource = productImageSourceFor(productId);
  const [communityImage, setCommunityImage] = useState(null);

  useEffect(() => {
    if (!productId || exactProductImageFor(productId)) return undefined;

    const controller = new AbortController();
    fetch(apiUrl(`product-image/${encodeURIComponent(productId)}`), { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => {
        if (data?.image) setCommunityImage(data.image);
      })
      .catch(() => {});

    return () => controller.abort();
  }, [productId]);

  return {
    imageUrl: exactUrl || communityImage?.image_url || null,
    source: exactSource || communityImage?.source_name || null,
    attribution: OPEN_BEAUTY_FACTS_ATTRIBUTION[productId] || communityImage,
  };
}
