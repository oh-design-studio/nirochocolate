import { z } from "zod";
import type { OrderItemType } from "@/types/database";

export const SHIPPING_FEE_PAISE = 0;

export const GIFT_CARD_PRESET_RUPEES = [
  500, 1000, 2000, 3000, 5000, 7500, 10000,
] as const;
export const GIFT_CARD_MIN_RUPEES = 100;
export const GIFT_CARD_MAX_RUPEES = 100000;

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

export const checkoutItemInputSchema = z.discriminatedUnion("itemType", [
  z.object({
    itemType: z.literal("product"),
    slug: z.string().trim().min(1).max(160),
    quantity: z.number().int().min(1).max(20),
  }),
  z.object({
    itemType: z.literal("gift_card"),
    amountRupees: z
      .number()
      .int()
      .min(GIFT_CARD_MIN_RUPEES)
      .max(GIFT_CARD_MAX_RUPEES),
    quantity: z.number().int().min(1).max(20),
    recipientMode: z.enum(["someone-else", "myself"]),
    recipientEmail: z.string().trim().max(200).optional().default(""),
    recipientName: z.string().trim().max(120).optional().default(""),
    deliveryDate: z.string().trim().max(20).optional().default(""),
    deliveryTime: z.string().trim().max(20).optional().default("Now"),
    message: z.string().trim().max(500).optional().default(""),
  }),
  z.object({
    itemType: z.literal("subscription"),
    giftLength: z.string().trim().min(1),
    pouches: z.string().trim().min(1),
    format: z.enum(TEA_OF_THE_MONTH_FORMATS),
    taste: z.enum(TEA_OF_THE_MONTH_TASTES),
    quantity: z.number().int().min(1).max(20),
    giftMessage: z.string().trim().max(500).optional().default(""),
    recipientEmail: z.string().trim().max(100).optional().default(""),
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
}

function formatInrWhole(rupees: number): string {
  return `₹${rupees.toLocaleString("en-IN")}`;
}

/**
 * Computes authoritative order line items and totals in integer paise.
 * Never trusts any price or total supplied by the browser.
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

  const items: PricedOrderItem[] = [];
  let subtotalPaise = 0;

  for (const input of inputs) {
    if (input.itemType === "product") {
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

      const unitPricePaise = product.price_paise;
      const lineTotalPaise = unitPricePaise * input.quantity;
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
          error: "Recipient email is required for gift cards sent to someone else.",
        };
      }

      const unitPricePaise = input.amountRupees * 100;
      const lineTotalPaise = unitPricePaise * input.quantity;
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

  return {
    ok: true,
    summary: {
      items,
      subtotalPaise,
      shippingPaise,
      totalPaise,
      currency: "INR",
    },
  };
}
