export type OrderStatus =
  | "pending"
  | "paid"
  | "failed"
  | "cancelled"
  | "refunded";

export type OrderItemType = "product" | "gift_card" | "subscription";

export interface ShippingAddressSnapshot {
  recipient_name: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
}

export interface ProfileRow {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  date_of_birth: string | null;
  created_at: string;
  updated_at: string;
}

export interface AddressRow {
  id: string;
  user_id: string;
  label: string;
  recipient_name: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductRow {
  id: string;
  slug: string;
  sku: string;
  title: string;
  category: string;
  weight: string;
  price_paise: number;
  description: string;
  image_urls: string[];
  in_stock: boolean;
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface OrderRow {
  id: string;
  user_id: string | null;
  order_number: string;
  status: OrderStatus;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: ShippingAddressSnapshot;
  order_note: string;
  idempotency_key: string | null;
  subtotal_paise: number;
  shipping_paise: number;
  total_paise: number;
  currency: string;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  razorpay_signature: string | null;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItemRow {
  id: string;
  order_id: string;
  item_type: OrderItemType;
  product_id: string | null;
  product_slug: string;
  title: string;
  subtitle: string | null;
  unit_price_paise: number;
  quantity: number;
  line_total_paise: number;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface OrderWithItems extends OrderRow {
  order_items: OrderItemRow[];
}
