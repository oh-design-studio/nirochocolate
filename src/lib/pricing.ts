import { z } from "zod";
import type { OrderItemType } from "@/types/database";

export const SHIPPING_FEE_PAISE = 0;

export const MAX_CART_ITEMS = 50;
export const MAX_QUANTITY_PER_PRODUCT = 20;
export const MIN_ORDER_TOTAL_PAISE = 100; // ₹1 minimum required by Razorpay INR
export const MAX_ORDER_TOTAL_PAISE = 100_000_000; // ₹10,00,000 hard order cap

export const GIFT_CARD_PRESET_RUPEES = [
  500, 1000, 2000, 3000, 5000, 7500, 10000,
] as const;
export const GIFT_CARD_MIN_RUPEES = 100;
export const GIFT_CARD_MAX_RUPEES = 100000;

export const GIFT_CARD_DELIVERY_TIMES = [
  "Now",
  "09:00 AM",
  "12:00 PM",
  "03:00 PM",
  "06:00 PM",
] as const;

export const TEA_OF_THE_MONTH_LENGTHS = [
  { label: "One Month", months: 1, basePaise: 150000 },
  { label: "Three Months", months: 3, basePaise: 420000 },
  { label: "Six Months", months: 6, basePaise: 810000 },
  { label: "Twelve Months", months: 12, basePaise: 1560000 },
  { label: "The Tea Master's Year", months: 12, basePaise: 2100000 },
] as const;

export const TEA_OF_THE_MONTH_POUCHES = [
  { label: "One Pouch", multiplier: 1 },
  { label: "Two Pouches", multiplier: 2 },
] as const;

export const TEA_OF_THE_MONTH_FORMATS = [
  "Biodegradable Silk Sachets",
  "Loose Leaf",
] as const;

export const TEA_OF_THE_MONTH_TASTES = [
  "Classic",
  "Modern",
  "A Little of Both",
  "Let Them Choose",
] as const;

const optionalEmailSchema = z
  .string()
  .trim()
  .max(200)
  .optional()
  .default("")
  .refine(
    (val) => val === "" || z.string().email().safeParse(val).success,
    "Please enter a valid email address."
  );

function isValidIsoDate(val: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) return false;
  const parsed = new Date(`${val}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return false;
  return parsed.toISOString().slice(0, 10) === val;
}

const optionalIsoDateSchema = z
  .string()
  .trim()
  .max(20)
  .optional()
  .default("")
  .refine(
    (val) => val === "" || isValidIsoDate(val),
    "Please enter a valid delivery date (YYYY-MM-DD)."
  );

export const checkoutItemInputSchema = z.discriminatedUnion("itemType", [
  z.object({
    itemType: z.literal("product"),
    slug: z.string().trim().min(1).max(160),
    quantity: z.number().int().min(1).max(MAX_QUANTITY_PER_PRODUCT),
  }),
  z.object({
    itemType: z.literal("gift_card"),
    amountRupees: z
      .number()
      .int()
      .min(GIFT_CARD_MIN_RUPEES)
      .max(GIFT_CARD_MAX_RUPEES),
    quantity: z.number().int().min(1).max(MAX_QUANTITY_PER_PRODUCT),
    recipientMode: z.enum(["someone-else", "myself"]),
    recipientEmail: optionalEmailSchema,
    recipientName: z.string().trim().max(120).optional().default(""),
    deliveryDate: optionalIsoDateSchema,
    deliveryTime: z.enum(GIFT_CARD_DELIVERY_TIMES).optional().default("Now"),
    message: z.string().trim().max(500).optional().default(""),
  }),
  z.object({
    itemType: z.literal("subscription"),
    giftLength: z.string().trim().min(1),
    pouches: z.string().trim().min(1),
    format: z.enum(TEA_OF_THE_MONTH_FORMATS),
    taste: z.enum(TEA_OF_THE_MONTH_TASTES),
    quantity: z.number().int().min(1).max(MAX_QUANTITY_PER_PRODUCT),
    giftMessage: z.string().trim().max(500).optional().default(""),
    recipientEmail: optionalEmailSchema.refine(
      (val) => val.length <= 100,
      "Recipient email must be 100 characters or fewer."
    ),
  }),
]);

export type CheckoutItemInput = z.infer<typeof checkoutItemInputSchema>;

export interface ProductPricingRecord {
  id: string;
  slug: string;
  title: string;
  weight: string;
  price_paise: number;
  in_stock: boolean;
  is_published: boolean;
}

export interface PricedOrderItem {
  item_type: OrderItemType;
  product_id: string | null;
  product_slug: string;
  title: string;
  subtitle: string | null;
  unit_price_paise: number;
  quantity: number;
  line_total_paise: number;
  metadata: Record<string, unknown>;
}

export interface PricedOrderSummary {
  items: PricedOrderItem[];
  subtotalPaise: number;
  shippingPaise: number;
  totalPaise: number;
  currency: "INR";
  requiresShippingAddress: boolean;
}

function formatInrWhole(rupees: number): string {
  return `₹${rupees.toLocaleString("en-IN")}`;
}

/**
 * Computes authoritative order line items and totals in integer paise.
 * Merges duplicate product slugs, enforces min/max bounds, and never trusts client prices.
 */
export function priceCheckoutItems(
  inputs: CheckoutItemInput[],
  productsBySlug: Map<string, ProductPricingRecord>
):
  | { ok: true; summary: PricedOrderSummary }
  | { ok: false; error: string } {
  if (inputs.length === 0) {
    return { ok: false, error: "Your cart is empty." };
  }

  if (inputs.length > MAX_CART_ITEMS) {
    return {
      ok: false,
      error: `Your cart cannot contain more than ${MAX_CART_ITEMS} line items.`,
    };
  }

  // Merge duplicate product slugs so clients cannot bypass per-product max quantity
  const normalizedInputs: CheckoutItemInput[] = [];
  const productIndexBySlug = new Map<string, number>();

  for (const input of inputs) {
    if (input.itemType === "product") {
      const existingIdx = productIndexBySlug.get(input.slug);
      if (existingIdx !== undefined) {
        const existing = normalizedInputs[existingIdx];
        if (existing.itemType === "product") {
          const mergedQuantity = existing.quantity + input.quantity;
          if (mergedQuantity > MAX_QUANTITY_PER_PRODUCT) {
            return {
              ok: false,
              error: `You can order at most ${MAX_QUANTITY_PER_PRODUCT} units of "${input.slug}" per order.`,
            };
          }
          normalizedInputs[existingIdx] = {
            ...existing,
            quantity: mergedQuantity,
          };
          continue;
        }
      }
      productIndexBySlug.set(input.slug, normalizedInputs.length);
    }
    normalizedInputs.push(input);
  }

  const items: PricedOrderItem[] = [];
  let subtotalPaise = 0;
  let requiresShippingAddress = false;

  for (const input of normalizedInputs) {
    if (input.itemType === "product") {
      requiresShippingAddress = true;
      const product = productsBySlug.get(input.slug);
      if (!product || !product.is_published) {
        return {
          ok: false,
          error: `Product "${input.slug}" is no longer available.`,
        };
      }
      if (!product.in_stock) {
        return {
          ok: false,
          error: `"${product.title}" is currently out of stock.`,
        };
      }
      if (!Number.isSafeInteger(product.price_paise) || product.price_paise <= 0) {
        return {
          ok: false,
          error: `"${product.title}" has an invalid price and cannot be ordered right now.`,
        };
      }

      const unitPricePaise = product.price_paise;
      const lineTotalPaise = unitPricePaise * input.quantity;
      if (!Number.isSafeInteger(lineTotalPaise) || lineTotalPaise <= 0) {
        return { ok: false, error: "Invalid order line total." };
      }
      subtotalPaise += lineTotalPaise;

      items.push({
        item_type: "product",
        product_id: product.id,
        product_slug: product.slug,
        title: product.title,
        subtitle: product.weight || null,
        unit_price_paise: unitPricePaise,
        quantity: input.quantity,
        line_total_paise: lineTotalPaise,
        metadata: {},
      });
      continue;
    }

    if (input.itemType === "gift_card") {
      if (input.recipientMode === "someone-else" && !input.recipientEmail) {
        return {
          ok: false,
          error:
            "Recipient email is required for gift cards sent to someone else.",
        };
      }

      const unitPricePaise = input.amountRupees * 100;
      const lineTotalPaise = unitPricePaise * input.quantity;
      if (!Number.isSafeInteger(lineTotalPaise) || lineTotalPaise <= 0) {
        return { ok: false, error: "Invalid gift card total." };
      }
      subtotalPaise += lineTotalPaise;

      items.push({
        item_type: "gift_card",
        product_id: null,
        product_slug: "jenwey-gift-card",
        title: `The Jenwey Gift Card (${formatInrWhole(input.amountRupees)})`,
        subtitle:
          input.recipientMode === "someone-else"
            ? `For ${input.recipientName || input.recipientEmail}`
            : "For yourself",
        unit_price_paise: unitPricePaise,
        quantity: input.quantity,
        line_total_paise: lineTotalPaise,
        metadata: {
          recipientMode: input.recipientMode,
          recipientEmail: input.recipientEmail,
          recipientName: input.recipientName,
          deliveryDate: input.deliveryDate,
          deliveryTime: input.deliveryTime,
          message: input.message,
        },
      });
      continue;
    }

    const lengthOpt = TEA_OF_THE_MONTH_LENGTHS.find(
      (opt) => opt.label === input.giftLength
    );
    const pouchOpt = TEA_OF_THE_MONTH_POUCHES.find(
      (opt) => opt.label === input.pouches
    );

    if (!lengthOpt || !pouchOpt) {
      return {
        ok: false,
        error: "Invalid Tea of the Month Club configuration.",
      };
    }

    const unitPricePaise = lengthOpt.basePaise * pouchOpt.multiplier;
    const lineTotalPaise = unitPricePaise * input.quantity;
    if (!Number.isSafeInteger(lineTotalPaise) || lineTotalPaise <= 0) {
      return { ok: false, error: "Invalid subscription total." };
    }
    subtotalPaise += lineTotalPaise;

    items.push({
      item_type: "subscription",
      product_id: null,
      product_slug: "jenwey-tea-of-the-month-club",
      title: "Jenwey Tea of the Month Club",
      subtitle: `${input.giftLength} · ${input.pouches} · ${input.format} · ${input.taste}`,
      unit_price_paise: unitPricePaise,
      quantity: input.quantity,
      line_total_paise: lineTotalPaise,
      metadata: {
        giftLength: input.giftLength,
        months: lengthOpt.months,
        pouches: input.pouches,
        format: input.format,
        taste: input.taste,
        giftMessage: input.giftMessage,
        recipientEmail: input.recipientEmail,
      },
    });
  }

  const shippingPaise = SHIPPING_FEE_PAISE;
  const totalPaise = subtotalPaise + shippingPaise;

  if (!Number.isSafeInteger(totalPaise) || totalPaise < MIN_ORDER_TOTAL_PAISE) {
    return {
      ok: false,
      error: "Order total must be at least ₹1.00.",
    };
  }

  if (totalPaise > MAX_ORDER_TOTAL_PAISE) {
    return {
      ok: false,
      error: `Order total cannot exceed ${formatInrWhole(
        MAX_ORDER_TOTAL_PAISE / 100
      )}.`,
    };
  }

  return {
    ok: true,
    summary: {
      items,
      subtotalPaise,
      shippingPaise,
      totalPaise,
      currency: "INR",
      requiresShippingAddress,
    },
  };
}
