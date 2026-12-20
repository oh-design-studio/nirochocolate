import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getPublicEnv,
  isRazorpayConfigured,
  isSupabaseAdminConfigured,
} from "@/lib/env";
import { validatePhoneNumber } from "@/lib/phone";
import {
  checkoutItemInputSchema,
  priceCheckoutItems,
  type ProductPricingRecord,
} from "@/lib/pricing";
import { getRazorpayClient } from "@/lib/razorpay";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  AddressRow,
  ProfileRow,
  ShippingAddressSnapshot,
} from "@/types/database";

const createOrderRequestSchema = z.object({
  items: z.array(checkoutItemInputSchema).min(1, "Your cart is empty."),
  orderNote: z.string().trim().max(500).optional().default(""),
  addressId: z.string().uuid().optional(),
});

function generateOrderNumber(): string {
  const datePart = new Date()
    .toISOString()
    .slice(0, 10)
    .replace(/-/g, "");
  const randPart = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `ORD-${datePart}-${randPart}`;
}

export async function POST(request: Request) {
  if (!isRazorpayConfigured()) {
    return NextResponse.json(
      {
        error:
          "Razorpay is not configured yet. Add NEXT_PUBLIC_RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to .env.local.",
        code: "RAZORPAY_UNCONFIGURED",
      },
      { status: 503 }
    );
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      {
        error: "Database admin client is not configured.",
        code: "DB_UNCONFIGURED",
      },
      { status: 503 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Authentication service unavailable.", code: "AUTH_UNAVAILABLE" },
      { status: 503 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      {
        error: "Please log in before completing checkout.",
        code: "AUTH_REQUIRED",
      },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload.", code: "INVALID_JSON" },
      { status: 400 }
    );
  }

  const parsed = createOrderRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ?? "Invalid checkout item payload.",
        code: "INVALID_PAYLOAD",
      },
      { status: 400 }
    );
  }

  const { items: rawItems, orderNote, addressId } = parsed.data;

  // Load user's profile & default (or selected) shipping address
  const addressQuery = supabase
    .from("addresses")
    .select("*")
    .eq("user_id", user.id);

  const [profileRes, addressRes] = await Promise.all([
    supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle(),
    addressId
      ? addressQuery.eq("id", addressId).maybeSingle()
      : addressQuery
          .order("is_default", { ascending: false })
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
  ]);

  if (profileRes.error || addressRes.error) {
    return NextResponse.json(
      {
        error:
          profileRes.error?.message ??
          addressRes.error?.message ??
          "Failed to load your account details.",
        code: "PROFILE_LOAD_FAILED",
      },
      { status: 500 }
    );
  }

  const profile = profileRes.data as ProfileRow | null;
  const address = addressRes.data as AddressRow | null;

  // Validate required customer & shipping fields before ever calling Razorpay
  const missing: string[] = [];

  const customerEmail = (user.email ?? profile?.email ?? "").trim();
  if (!customerEmail) {
    missing.push("email");
  }

  const customerName = (
    address?.recipient_name ||
    profile?.full_name ||
    ""
  ).trim();
  if (!customerName) {
    missing.push("full name");
  }

  const rawPhone = (address?.phone || profile?.phone || "").trim();
  const phoneCheck = validatePhoneNumber(rawPhone, { required: true });
  if (!phoneCheck.valid) {
    missing.push("valid phone number");
  }

  if (
    !address ||
    !address.line1.trim() ||
    !address.city.trim() ||
    !address.state.trim() ||
    !address.postal_code.trim()
  ) {
    missing.push("delivery address");
  }

  if (missing.length > 0 || !address || !phoneCheck.valid) {
    return NextResponse.json(
      {
        code: "PROFILE_INCOMPLETE",
        missing,
        error: `Please complete your ${missing.join(", ")} in My Account before proceeding to payment.`,
      },
      { status: 400 }
    );
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "Database admin client unavailable.", code: "DB_UNCONFIGURED" },
      { status: 503 }
    );
  }

  // Fetch authoritative prices for all product items from public.products
  const productSlugs = Array.from(
    new Set(
      rawItems
        .filter((item) => item.itemType === "product")
        .map((item) => item.slug)
    )
  );

  const productsBySlug = new Map<string, ProductPricingRecord>();

  if (productSlugs.length > 0) {
    const { data: productRows, error: productError } = await admin
      .from("products")
      .select("id, slug, title, weight, price_paise, in_stock, is_published")
      .in("slug", productSlugs);

    if (productError) {
      return NextResponse.json(
        { error: productError.message, code: "PRODUCT_LOOKUP_FAILED" },
        { status: 500 }
      );
    }

    for (const row of (productRows ?? []) as ProductPricingRecord[]) {
      productsBySlug.set(row.slug, row);
    }
  }

  const priced = priceCheckoutItems(rawItems, productsBySlug);
  if (!priced.ok) {
    return NextResponse.json(
      { error: priced.error, code: "INVALID_ITEMS" },
      { status: 400 }
    );
  }

  const { summary } = priced;
  const orderNumber = generateOrderNumber();

  // Create Razorpay order using server-calculated paise amount
  let razorpayOrderId: string;
  try {
    const razorpay = getRazorpayClient();
    const rzpOrder = await razorpay.orders.create({
      amount: summary.totalPaise,
      currency: summary.currency,
      receipt: orderNumber,
      notes: {
        order_number: orderNumber,
        user_id: user.id,
      },
    });
    razorpayOrderId = rzpOrder.id;
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Failed to initialize payment with Razorpay.";
    return NextResponse.json(
      { error: message, code: "RAZORPAY_ORDER_FAILED" },
      { status: 502 }
    );
  }

  const shippingSnapshot: ShippingAddressSnapshot = {
    recipient_name: address.recipient_name,
    phone: phoneCheck.normalized,
    line1: address.line1,
    line2: address.line2 || undefined,
    city: address.city,
    state: address.state,
    postal_code: address.postal_code,
    country: address.country,
  };

  // Persist pending order + line items via service_role
  const { data: insertedOrder, error: orderInsertError } = await admin
    .from("orders")
    .insert({
      user_id: user.id,
      order_number: orderNumber,
      status: "pending",
      customer_name: customerName,
      customer_email: customerEmail,
      customer_phone: phoneCheck.normalized,
      shipping_address: shippingSnapshot,
      order_note: orderNote,
      subtotal_paise: summary.subtotalPaise,
      shipping_paise: summary.shippingPaise,
      total_paise: summary.totalPaise,
      currency: summary.currency,
      razorpay_order_id: razorpayOrderId,
    })
    .select("id, order_number")
    .single();

  if (orderInsertError || !insertedOrder) {
    return NextResponse.json(
      {
        error: orderInsertError?.message ?? "Failed to save pending order.",
        code: "ORDER_SAVE_FAILED",
      },
      { status: 500 }
    );
  }

  const lineItemsToInsert = summary.items.map((item) => ({
    order_id: insertedOrder.id,
    item_type: item.item_type,
    product_id: item.product_id,
    product_slug: item.product_slug,
    title: item.title,
    subtitle: item.subtitle,
    unit_price_paise: item.unit_price_paise,
    quantity: item.quantity,
    line_total_paise: item.line_total_paise,
    metadata: item.metadata,
  }));

  const { error: itemsInsertError } = await admin
    .from("order_items")
    .insert(lineItemsToInsert);

  if (itemsInsertError) {
    await admin.from("orders").delete().eq("id", insertedOrder.id);
    return NextResponse.json(
      {
        error: itemsInsertError.message,
        code: "ORDER_ITEMS_SAVE_FAILED",
      },
      { status: 500 }
    );
  }

  const { NEXT_PUBLIC_RAZORPAY_KEY_ID } = getPublicEnv();

  return NextResponse.json({
    orderId: insertedOrder.id,
    orderNumber: insertedOrder.order_number,
    razorpayOrderId,
    amountPaise: summary.totalPaise,
    currency: summary.currency,
    keyId: NEXT_PUBLIC_RAZORPAY_KEY_ID,
    prefill: {
      name: customerName,
      email: customerEmail,
      contact: phoneCheck.normalized,
    },
  });
}
