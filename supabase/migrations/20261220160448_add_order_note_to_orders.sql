-- Add optional customer order note column to orders
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS order_note TEXT NOT NULL DEFAULT '';
