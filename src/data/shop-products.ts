export interface StorageInfoContent {
  usageLine: string;
  storageLine: string;
  freshnessLabel: string;
  freshnessDuration: string;
  freshnessNote: string;
}

export interface IngredientsContent {
  summaryLine: string;
  purityLine: string;
}

export interface NutritionValuesContent {
  note: string;
  items: string[];
  disclaimer: string;
}

export interface AllergensContent {
  primaryLine: string;
  facilityLine: string;
}

export interface IngredientLayer {
  name: string;
  ingredients: string;
}

export interface ShopProduct {
  id: string;
  slug: string;
  sku: string;
  title: string;
  category: string;
  weight: string;
  pricePaise: number;
  priceFormatted: string;
  images: {
    src: string;
    alt: string;
    fit?: "cover" | "contain";
  }[];
  description: string;
  bestBefore: string;
  storageInfo: StorageInfoContent;
  ingredientsContent: IngredientsContent;
  nutritionValues: NutritionValuesContent;
  allergens: AllergensContent;
  layers: IngredientLayer[];
  manufacturer: string;
  fssai: string;
}

export const SHOP_CATEGORIES = [
  "All Products",
  "Assorted Boxes",
  "Dark Chocolate",
  "Coffee Chocolate",
  "Milk Chocolate",
] as const;

export const SHOP_PRODUCTS: ShopProduct[] = [
  {
    id: "zin-chocolate-box-of-16",
    slug: "zin-chocolate-box-of-16",
    sku: "ZIN-CHOC-16",
    title: "Zin chocolate (box of 16)",
    category: "Assorted Boxes",
    weight: "144 g",
    pricePaise: 79900,
    priceFormatted: "₹799.00",
    images: [
      {
        src: "/images/shop/product-1/img-1.webp",
        alt: "Zin chocolate (box of 16) gift box presentation",
      },
      {
        src: "/images/shop/product-1/img-2.webp",
        alt: "Zin chocolate (box of 16) inside tray and tasting card",
      },
      {
        src: "/images/shop/product-1/img-3.webp",
        alt: "Zin handcrafted chocolate pieces close-up",
      },
      {
        src: "/images/shop/product-1/img-4.webp",
        alt: "Zin chocolate ingredients, nutrition facts, storage and allergen information",
        fit: "contain",
      },
    ],
    description:
      "Each ZIN chocolate is crafted in micro-batches using aged cacao beans, pure ingredients, and patient hands. Free from preservatives or emulsifiers, every piece captures the true essence of cacao — rich, balanced, and deeply satisfying. Designed to be savoured slowly, ZIN is more than chocolate — it’s an experience of purity and craft.",
    bestBefore: "6 months from date of manufacture",
    storageInfo: {
      usageLine:
        "ZIN chocolates are best enjoyed at room temperature (around 20°C).",
      storageLine:
        "Store them in a cool, dry environment (18°C) away from direct sunlight and strong odours. If refrigerated, allow the chocolates to rest at room temperature for 30 minutes before serving to restore their natural texture and flavour.",
      freshnessLabel: "Optimal freshness:",
      freshnessDuration: "8 to 26 days",
      freshnessNote:
        "For best results, keep sealed in their original packaging or an airtight container.",
    },
    ingredientsContent: {
      summaryLine:
        "Cacao beans, cocoa butter, raw cane sugar, milk solids (for milk variants), and natural coffee extract (for coffee variants).",
      purityLine: "No preservatives. No emulsifiers. Pure indulgence.",
    },
    nutritionValues: {
      note: "(per 100g — you can adjust as per actual data later)",
      items: [
        "Energy: 550 kcal",
        "Fat: 40 g",
        "Saturated Fat: 24 g",
        "Carbohydrates: 38 g",
        "Sugars: 28 g",
        "Protein: 7 g",
        "Fibre: 6 g",
        "Sodium: <0.1 g",
      ],
      disclaimer:
        "(Values are approximate and may vary slightly with each micro-batch.)",
    },
    allergens: {
      primaryLine: "Contains milk (for milk and coffee variants).",
      facilityLine:
        "Produced in a facility that also handles nuts and dairy.",
    },
    layers: [
      {
        name: "Dark Chocolate (70% Dark)",
        ingredients: "Cocoa Solids, Cocoa Butter, Sugar",
      },
      {
        name: "Coffee Chocolate (65% Coffee)",
        ingredients: "Cocoa Solids, Cocoa Butter, Coffee, Milk Solids, Sugar",
      },
      {
        name: "Milk Chocolate (55% Milk)",
        ingredients: "Cocoa Solids, Cocoa Butter, Milk Solids, Sugar",
      },
    ],
    manufacturer: "ZOAZ: Sangam, B-102, Santacruz (W), Mumbai - 400054",
    fssai: "21524006001137",
  },
  {
    id: "zin-70-dark-chocolate-box",
    slug: "zin-70-dark-chocolate-box",
    sku: "ZIN-DRK-12",
    title: "Zin 70% dark chocolate (box of 12)",
    category: "Dark Chocolate",
    weight: "108 g",
    pricePaise: 69900,
    priceFormatted: "₹699.00",
    images: [
      {
        src: "/images/shop/product-1/img-3.webp",
        alt: "Zin 70% dark handcrafted chocolate pieces close-up",
      },
      {
        src: "/images/shop/product-1/img-2.webp",
        alt: "Zin 70% dark chocolate inside tray and tasting card",
      },
      {
        src: "/images/shop/product-1/img-1.webp",
        alt: "Zin 70% dark chocolate gift box presentation",
      },
      {
        src: "/images/shop/product-1/img-4.webp",
        alt: "Zin chocolate ingredients, nutrition facts, storage and allergen information",
        fit: "contain",
      },
    ],
    description:
      "Crafted for lovers of bold, uncluttered cacao. Our 70% dark micro-batch box brings together single-origin cocoa solids, pure cocoa butter, and a touch of raw cane sugar — delivering deep roasted notes with a smooth, lingering finish and zero preservatives or emulsifiers.",
    bestBefore: "6 months from date of manufacture",
    storageInfo: {
      usageLine:
        "ZIN chocolates are best enjoyed at room temperature (around 20°C).",
      storageLine:
        "Store them in a cool, dry environment (18°C) away from direct sunlight and strong odours. If refrigerated, allow the chocolates to rest at room temperature for 30 minutes before serving to restore their natural texture and flavour.",
      freshnessLabel: "Optimal freshness:",
      freshnessDuration: "8 to 26 days",
      freshnessNote:
        "For best results, keep sealed in their original packaging or an airtight container.",
    },
    ingredientsContent: {
      summaryLine: "Cocoa solids, cocoa butter, and raw cane sugar.",
      purityLine: "No preservatives. No emulsifiers. Pure dark indulgence.",
    },
    nutritionValues: {
      note: "(per 100g — 70% Dark variant)",
      items: [
        "Energy: 598.54 kcal",
        "Total Fat: 42.58 g",
        "Carbohydrates: 46.17 g",
        "Total Protein: 7.66 g",
      ],
      disclaimer:
        "(Values are approximate and may vary slightly with each micro-batch.)",
    },
    allergens: {
      primaryLine: "Dairy-free recipe.",
      facilityLine:
        "Produced in a facility that also handles soy, nuts and milk.",
    },
    layers: [
      {
        name: "Dark Chocolate (70% Dark)",
        ingredients: "Cocoa Solids, Cocoa Butter, Sugar",
      },
    ],
    manufacturer: "ZOAZ: Sangam, B-102, Santacruz (W), Mumbai - 400054",
    fssai: "21524006001137",
  },
  {
    id: "zin-65-coffee-chocolate-box",
    slug: "zin-65-coffee-chocolate-box",
    sku: "ZIN-COF-12",
    title: "Zin 65% coffee chocolate (box of 12)",
    category: "Coffee Chocolate",
    weight: "108 g",
    pricePaise: 74900,
    priceFormatted: "₹749.00",
    images: [
      {
        src: "/images/shop/product-1/img-2.webp",
        alt: "Zin 65% coffee chocolate inside tray and tasting card",
      },
      {
        src: "/images/shop/product-1/img-3.webp",
        alt: "Zin 65% coffee chocolate pieces close-up",
      },
      {
        src: "/images/shop/product-1/img-1.webp",
        alt: "Zin 65% coffee chocolate gift box presentation",
      },
      {
        src: "/images/shop/product-1/img-4.webp",
        alt: "Zin chocolate ingredients, nutrition facts, storage and allergen information",
        fit: "contain",
      },
    ],
    description:
      "Rich 65% cacao paired with aromatic roasted coffee for an indulgent late-afternoon ritual. Slow-conched in small batches with pure cocoa butter and a hint of milk solids, each square balances bittersweet espresso intensity with a velvety melt.",
    bestBefore: "6 months from date of manufacture",
    storageInfo: {
      usageLine:
        "ZIN chocolates are best enjoyed at room temperature (around 20°C).",
      storageLine:
        "Store them in a cool, dry environment (18°C) away from direct sunlight and strong odours. If refrigerated, allow the chocolates to rest at room temperature for 30 minutes before serving to restore their natural texture and flavour.",
      freshnessLabel: "Optimal freshness:",
      freshnessDuration: "8 to 26 days",
      freshnessNote:
        "For best results, keep sealed in their original packaging or an airtight container.",
    },
    ingredientsContent: {
      summaryLine:
        "Cocoa solids, cocoa butter, roasted coffee, milk solids, and raw cane sugar.",
      purityLine: "No preservatives. No emulsifiers. Pure indulgence.",
    },
    nutritionValues: {
      note: "(per 100g — 65% Coffee variant)",
      items: [
        "Energy: 585.49 kcal",
        "Total Fat: 41.93 g",
        "Carbohydrates: 44.45 g",
        "Total Protein: 7.58 g",
      ],
      disclaimer:
        "(Values are approximate and may vary slightly with each micro-batch.)",
    },
    allergens: {
      primaryLine: "Contains milk.",
      facilityLine:
        "Produced in a facility that also handles soy, nuts and milk.",
    },
    layers: [
      {
        name: "Coffee Chocolate (65% Coffee)",
        ingredients: "Cocoa Solids, Cocoa Butter, Coffee, Milk Solids, Sugar",
      },
    ],
    manufacturer: "ZOAZ: Sangam, B-102, Santacruz (W), Mumbai - 400054",
    fssai: "21524006001137",
  },
  {
    id: "zin-55-milk-chocolate-box",
    slug: "zin-55-milk-chocolate-box",
    sku: "ZIN-MLK-12",
    title: "Zin 55% milk chocolate (box of 12)",
    category: "Milk Chocolate",
    weight: "108 g",
    pricePaise: 64900,
    priceFormatted: "₹649.00",
    images: [
      {
        src: "/images/shop/product-1/img-1.webp",
        alt: "Zin 55% milk chocolate gift box presentation",
      },
      {
        src: "/images/shop/product-1/img-3.webp",
        alt: "Zin 55% milk chocolate pieces close-up",
      },
      {
        src: "/images/shop/product-1/img-2.webp",
        alt: "Zin 55% milk chocolate inside tray and tasting card",
      },
      {
        src: "/images/shop/product-1/img-4.webp",
        alt: "Zin chocolate ingredients, nutrition facts, storage and allergen information",
        fit: "contain",
      },
    ],
    description:
      "A grown-up take on classic milk chocolate. At 55% cacao, this micro-batch box brings creamy milk solids and raw cane sugar together with generous cocoa intensity — smooth, gently caramelized, and crafted without preservatives or emulsifiers.",
    bestBefore: "6 months from date of manufacture",
    storageInfo: {
      usageLine:
        "ZIN chocolates are best enjoyed at room temperature (around 20°C).",
      storageLine:
        "Store them in a cool, dry environment (18°C) away from direct sunlight and strong odours. If refrigerated, allow the chocolates to rest at room temperature for 30 minutes before serving to restore their natural texture and flavour.",
      freshnessLabel: "Optimal freshness:",
      freshnessDuration: "8 to 26 days",
      freshnessNote:
        "For best results, keep sealed in their original packaging or an airtight container.",
    },
    ingredientsContent: {
      summaryLine:
        "Cocoa solids, cocoa butter, milk solids, and raw cane sugar.",
      purityLine: "No preservatives. No emulsifiers. Pure indulgence.",
    },
    nutritionValues: {
      note: "(per 100g — 55% Milk variant)",
      items: [
        "Energy: 516.45 kcal",
        "Total Fat: 28.81 g",
        "Carbohydrates: 59.90 g",
        "Total Protein: 4.39 g",
      ],
      disclaimer:
        "(Values are approximate and may vary slightly with each micro-batch.)",
    },
    allergens: {
      primaryLine: "Contains milk.",
      facilityLine:
        "Produced in a facility that also handles soy, nuts and milk.",
    },
    layers: [
      {
        name: "Milk Chocolate (55% Milk)",
        ingredients: "Cocoa Solids, Cocoa Butter, Milk Solids, Sugar",
      },
    ],
    manufacturer: "ZOAZ: Sangam, B-102, Santacruz (W), Mumbai - 400054",
    fssai: "21524006001137",
  },
  {
    id: "zin-grand-tasting-box-of-24",
    slug: "zin-grand-tasting-box-of-24",
    sku: "ZIN-CHOC-24",
    title: "Zin grand tasting (box of 24)",
    category: "Assorted Boxes",
    weight: "216 g",
    pricePaise: 119900,
    priceFormatted: "₹1,199.00",
    images: [
      {
        src: "/images/shop/product-1/img-2.webp",
        alt: "Zin grand tasting box of 24 inside tray and tasting card",
      },
      {
        src: "/images/shop/product-1/img-1.webp",
        alt: "Zin grand tasting box of 24 gift box presentation",
      },
      {
        src: "/images/shop/product-1/img-3.webp",
        alt: "Zin handcrafted assorted chocolate pieces close-up",
      },
      {
        src: "/images/shop/product-1/img-4.webp",
        alt: "Zin chocolate ingredients, nutrition facts, storage and allergen information",
        fit: "contain",
      },
    ],
    description:
      "Designed for sharing and gifting, our signature 24-piece tasting box gathers equal portions of 70% Dark, 65% Coffee, and 55% Milk micro-batch chocolates. Presented in our keepsake box with a guided tasting card, it offers the complete ZIN cacao journey in one gift.",
    bestBefore: "6 months from date of manufacture",
    storageInfo: {
      usageLine:
        "ZIN chocolates are best enjoyed at room temperature (around 20°C).",
      storageLine:
        "Store them in a cool, dry environment (18°C) away from direct sunlight and strong odours. If refrigerated, allow the chocolates to rest at room temperature for 30 minutes before serving to restore their natural texture and flavour.",
      freshnessLabel: "Optimal freshness:",
      freshnessDuration: "8 to 26 days",
      freshnessNote:
        "For best results, keep sealed in their original packaging or an airtight container.",
    },
    ingredientsContent: {
      summaryLine:
        "Cacao beans, cocoa butter, raw cane sugar, milk solids (for milk and coffee variants), and natural coffee extract (for coffee variants).",
      purityLine: "No preservatives. No emulsifiers. Pure indulgence.",
    },
    nutritionValues: {
      note: "(per 100g — assorted across variants)",
      items: [
        "Energy: 550 kcal",
        "Fat: 40 g",
        "Saturated Fat: 24 g",
        "Carbohydrates: 38 g",
        "Sugars: 28 g",
        "Protein: 7 g",
        "Fibre: 6 g",
        "Sodium: <0.1 g",
      ],
      disclaimer:
        "(Values are approximate and may vary slightly with each micro-batch.)",
    },
    allergens: {
      primaryLine: "Contains milk (for milk and coffee variants).",
      facilityLine:
        "Produced in a facility that also handles soy, nuts and milk.",
    },
    layers: [
      {
        name: "Dark Chocolate (70% Dark)",
        ingredients: "Cocoa Solids, Cocoa Butter, Sugar",
      },
      {
        name: "Coffee Chocolate (65% Coffee)",
        ingredients: "Cocoa Solids, Cocoa Butter, Coffee, Milk Solids, Sugar",
      },
      {
        name: "Milk Chocolate (55% Milk)",
        ingredients: "Cocoa Solids, Cocoa Butter, Milk Solids, Sugar",
      },
    ],
    manufacturer: "ZOAZ: Sangam, B-102, Santacruz (W), Mumbai - 400054",
    fssai: "21524006001137",
  },
];

export function getProductBySlug(slug: string): ShopProduct | undefined {
  return SHOP_PRODUCTS.find((product) => product.slug === slug);
}
