-- Harden orders & order_items: BIGINT money columns, idempotency key, math CHECK constraints,
-- and atomic RPC function to insert orders + order_items in one database transaction.

-- 1. Upgrade money columns from INTEGER to BIGINT to prevent overflow on large orders
ALTER TABLE public.orders
  ALTER COLUMN subtotal_paise TYPE BIGINT,
  ALTER COLUMN shipping_paise TYPE BIGINT,
  ALTER COLUMN total_paise TYPE BIGINT;

ALTER TABLE public.order_items
  ALTER COLUMN unit_price_paise TYPE BIGINT,
  ALTER COLUMN line_total_paise TYPE BIGINT;

-- 2. Add idempotency key column with per-user uniqueness
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS idempotency_key TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_user_idempotency_key
  ON public.orders(user_id, idempotency_key)
  WHERE idempotency_key IS NOT NULL;

-- 3. Add arithmetic integrity CHECK constraints (idempotent via pg_constraint check)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'orders_total_equals_subtotal_plus_shipping'
  ) THEN
    ALTER TABLE public.orders
      ADD CONSTRAINT orders_total_equals_subtotal_plus_shipping
      CHECK (total_paise = subtotal_paise + shipping_paise);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'order_items_line_total_equals_unit_times_qty'
  ) THEN
    ALTER TABLE public.order_items
      ADD CONSTRAINT order_items_line_total_equals_unit_times_qty
      CHECK (line_total_paise = unit_price_paise * quantity);
  END IF;
END;
$$;

-- 4. Atomic transaction helper: creates orders + order_items together BEFORE calling Razorpay.
-- Only executable by service_role.
CREATE OR REPLACE FUNCTION public.create_pending_order(
  p_user_id UUID,
  p_order_number TEXT,
  p_idempotency_key TEXT,
  p_customer_name TEXT,
  p_customer_email TEXT,
  p_customer_phone TEXT,
  p_shipping_address JSONB,
  p_order_note TEXT,
  p_subtotal_paise BIGINT,
  p_shipping_paise BIGINT,
  p_total_paise BIGINT,
  p_currency TEXT,
  p_items JSONB
)
RETURNS TABLE(order_id UUID, order_number TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order_id UUID;
BEGIN
  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Order items array cannot be empty';
  END IF;

  INSERT INTO public.orders (
    user_id,
    order_number,
    idempotency_key,
    status,
    customer_name,
    customer_email,
    customer_phone,
    shipping_address,
    order_note,
    subtotal_paise,
    shipping_paise,
    total_paise,
    currency,
    razorpay_order_id
  )
  VALUES (
    p_user_id,
    p_order_number,
    p_idempotency_key,
    'pending',
    p_customer_name,
    p_customer_email,
    p_customer_phone,
    p_shipping_address,
    COALESCE(p_order_note, ''),
    p_subtotal_paise,
    p_shipping_paise,
    p_total_paise,
    COALESCE(p_currency, 'INR'),
    NULL
  )
  RETURNING id INTO v_order_id;

  INSERT INTO public.order_items (
    order_id,
    item_type,
    product_id,
    product_slug,
    title,
    subtitle,
    unit_price_paise,
    quantity,
    line_total_paise,
    metadata
  )
  SELECT
    v_order_id,
    item->>'item_type',
    NULLIF(item->>'product_id', '')::UUID,
    item->>'product_slug',
    item->>'title',
    NULLIF(item->>'subtitle', ''),
    (item->>'unit_price_paise')::BIGINT,
    (item->>'quantity')::INTEGER,
    (item->>'line_total_paise')::BIGINT,
    COALESCE(item->'metadata', '{}'::jsonb)
  FROM jsonb_array_elements(p_items) AS item;

  RETURN QUERY SELECT v_order_id, p_order_number;
END;
$$;

REVOKE ALL ON FUNCTION public.create_pending_order(
  UUID, TEXT, TEXT, TEXT, TEXT, TEXT, JSONB, TEXT, BIGINT, BIGINT, BIGINT, TEXT, JSONB
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.create_pending_order(
  UUID, TEXT, TEXT, TEXT, TEXT, TEXT, JSONB, TEXT, BIGINT, BIGINT, BIGINT, TEXT, JSONB
) TO service_role;
