-- Seed 4 additional sample chocolate products to match src/data/shop-products.ts

INSERT INTO public.products (
  slug,
  sku,
  title,
  category,
  weight,
  price_paise,
  description,
  image_urls,
  in_stock,
  is_published,
  sort_order
)
VALUES
  (
    'zin-70-dark-chocolate-box',
    'ZIN-DRK-12',
    'Zin 70% dark chocolate (box of 12)',
    'Dark Chocolate',
    '108 g',
    69900,
    'Crafted for lovers of bold, uncluttered cacao. Our 70% dark micro-batch box brings together single-origin cocoa solids, pure cocoa butter, and a touch of raw cane sugar — delivering deep roasted notes with a smooth, lingering finish and zero preservatives or emulsifiers.',
    '[
      "/images/shop/product-1/img-3.webp",
      "/images/shop/product-1/img-2.webp",
      "/images/shop/product-1/img-1.webp",
      "/images/shop/product-1/img-4.webp"
    ]'::jsonb,
    TRUE,
    TRUE,
    2
  ),
  (
    'zin-65-coffee-chocolate-box',
    'ZIN-COF-12',
    'Zin 65% coffee chocolate (box of 12)',
    'Coffee Chocolate',
    '108 g',
    74900,
    'Rich 65% cacao paired with aromatic roasted coffee for an indulgent late-afternoon ritual. Slow-conched in small batches with pure cocoa butter and a hint of milk solids, each square balances bittersweet espresso intensity with a velvety melt.',
    '[
      "/images/shop/product-1/img-2.webp",
      "/images/shop/product-1/img-3.webp",
      "/images/shop/product-1/img-1.webp",
      "/images/shop/product-1/img-4.webp"
    ]'::jsonb,
    TRUE,
    TRUE,
    3
  ),
  (
    'zin-55-milk-chocolate-box',
    'ZIN-MLK-12',
    'Zin 55% milk chocolate (box of 12)',
    'Milk Chocolate',
    '108 g',
    64900,
    'A grown-up take on classic milk chocolate. At 55% cacao, this micro-batch box brings creamy milk solids and raw cane sugar together with generous cocoa intensity — smooth, gently caramelized, and crafted without preservatives or emulsifiers.',
    '[
      "/images/shop/product-1/img-1.webp",
      "/images/shop/product-1/img-3.webp",
      "/images/shop/product-1/img-2.webp",
      "/images/shop/product-1/img-4.webp"
    ]'::jsonb,
    TRUE,
    TRUE,
    4
  ),
  (
    'zin-grand-tasting-box-of-24',
    'ZIN-CHOC-24',
    'Zin grand tasting (box of 24)',
    'Assorted Boxes',
    '216 g',
    119900,
    'Designed for sharing and gifting, our signature 24-piece tasting box gathers equal portions of 70% Dark, 65% Coffee, and 55% Milk micro-batch chocolates. Presented in our keepsake box with a guided tasting card, it offers the complete ZIN cacao journey in one gift.',
    '[
      "/images/shop/product-1/img-2.webp",
      "/images/shop/product-1/img-1.webp",
      "/images/shop/product-1/img-3.webp",
      "/images/shop/product-1/img-4.webp"
    ]'::jsonb,
    TRUE,
    TRUE,
    5
  )
ON CONFLICT (slug) DO NOTHING;
