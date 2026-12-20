-- Explicit API role grants and initial storefront product seed

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- Public catalog read
GRANT SELECT ON public.products TO anon, authenticated;

-- Authenticated user profile & address management
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.addresses TO authenticated;

-- Authenticated user order history read (orders are created/verified server-side)
GRANT SELECT ON public.orders, public.order_items TO authenticated;

-- Full server access via service_role
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;

-- Seed initial chocolate product so /api/health and Razorpay server lookups work immediately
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
VALUES (
  'zin-chocolate-box-of-16',
  'ZIN-CHOC-16',
  'Zin chocolate (box of 16)',
  'Assorted Boxes',
  '144 g',
  79900,
  'Each ZIN chocolate is crafted in micro-batches using aged cacao beans, pure ingredients, and patient hands. Free from preservatives or emulsifiers, every piece captures the true essence of cacao — rich, balanced, and deeply satisfying. Designed to be savoured slowly, ZIN is more than chocolate — it’s an experience of purity and craft.',
  '[
    "/images/shop/product-1/img-1.webp",
    "/images/shop/product-1/img-2.webp",
    "/images/shop/product-1/img-3.webp",
    "/images/shop/product-1/img-4.webp"
  ]'::jsonb,
  TRUE,
  TRUE,
  1
)
ON CONFLICT (slug) DO NOTHING;
