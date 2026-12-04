
export const INGREDIENT_INFO = {
  glycerin: {
    category: "Hydration",
    role: "Humectant",
    description:
      "Helps attract and retain water in the outer layer of the skin.",
  },
  "hyaluronic acid": {
    category: "Hydration",
    role: "Humectant",
    description:
      "Helps the skin retain moisture and feel hydrated.",
  },
  ceramides: {
    category: "Barrier support",
    role: "Skin-identical lipids",
    description:
      "Help support the skin's protective moisture barrier.",
  },
  niacinamide: {
    category: "Skin conditioning",
    role: "Vitamin B3",
    description:
      "Commonly used to support skin conditioning and improve the appearance of uneven tone.",
  },
  "salicylic acid": {
    category: "Exfoliation",
    role: "Beta hydroxy acid",
    description:
      "Helps exfoliate within pores and is commonly used in blemish-focused skincare.",
  },
  retinol: {
    category: "Skin renewal",
    role: "Retinoid",
    description:
      "Used in skincare products targeting the appearance of fine lines and uneven texture.",
  },
  "vitamin c": {
    category: "Brightening",
    role: "Antioxidant",
    description:
      "Commonly used in products targeting dullness and uneven-looking skin tone.",
  },
  squalane: {
    category: "Barrier support",
    role: "Emollient",
    description:
      "Helps soften skin and reduce moisture loss.",
  },
  panthenol: {
    category: "Hydration",
    role: "Pro-vitamin B5",
    description:
      "Used as a moisturizing and skin-conditioning ingredient.",
  },
  allantoin: {
    category: "Skin conditioning",
    role: "Skin protectant",
    description:
      "Commonly used to condition and soothe the feel of skin.",
  },
  "tea tree oil": {
    category: "Botanical",
    role: "Plant-derived oil",
    description:
      "Used in some blemish-focused skincare formulations. It may irritate sensitive skin.",
  },
  "azelaic acid": {
    category: "Tone and texture",
    role: "Dicarboxylic acid",
    description:
      "Used in skincare targeting uneven tone and blemish-prone skin.",
  },
};

export function getIngredientInfo(name) {
  const normalized = name.toLowerCase().trim();

  return (
    INGREDIENT_INFO[normalized] || {
      category: "Other",
      role: "Cosmetic ingredient",
      description:
        "Ingredient information is not yet available in our guide.",
    }
  );
}
