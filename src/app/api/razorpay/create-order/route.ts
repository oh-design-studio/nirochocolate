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
  MAX_CART_ITEMS,
  checkoutItemInputSchema,
  priceCheckoutItems,
  type ProductPricingRecord,
} from "@/lib/pricing";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  createRazorpayOrderWithTimeout,
  extractRazorpayErrorInfo,
} from "@/lib/razorpay";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  AddressRow,
  OrderRow,
  ProfileRow,
  ShippingAddressSnapshot,
} from "@/types/database";

const ALLOWED_SHIPPING_COUNTRIES = new Set(["india"]);
const ORDER_NUMBER_MAX_RETRIES = 3;

const idempotencyKeySchema = z
  .string()
  .trim()
  .min(8)
  .max(128)
  .regex(/^[A-Za-z0-9_-]+$/);

const createOrderRequestSchema = z.object({
  items: z
    .array(checkoutItemInputSchema)
    .min(1, "Your cart is empty.")
    .max(
      MAX_CART_ITEMS,
      `Your cart cannot contain more than ${MAX_CART_ITEMS} line items.`
    ),
  orderNote: z.string().trim().max(500).optional().default(""),
  addressId: z.string().uuid().optional(),
  expectedTotalPaise: z.number().int().positive().optional(),
});

function generateOrderNumber(): string {
  const datePart = new Date()
    .toISOString()
    .slice(0, 10)
    .replace(/-/g, "");
  // 6 random bytes = 12 hex chars (~281 trillion values per UTC day)
  const randPart = crypto.randomBytes(6).toString("hex").toUpperCase();
  return `ORD-${datePart}-${randPart}`;
}

function isAuthMissingSessionError(error: {
  name?: string;
  status?: number;
}): boolean {
  return (
    error.name === "AuthSessionMissingError" ||
    error.status === 400 ||
    error.status === 401 ||
    error.status === 403
  );
}

function isValidPostalCode(postalCode: string, country: string): boolean {
  const cleaned = postalCode.trim();
  if (!/^\d{4,10}$/.test(cleaned)) return false;
  if (country.trim().toLowerCase() === "india") {
    return /^[1-9]\d{5}$/.test(cleaned);
  }
  return true;
}

export async function POST(request: Request) {
  // Basic per-IP rate limit before auth/DB work
  const ip = getClientIp(request);
  const ipLimit = checkRateLimit(`create-order:ip:${ip}`, {
    limit: 20,
    windowMs: 60_000,
  });
  if (!ipLimit.allowed) {
    return NextResponse.json(
      {
        error: "Too many checkout requests. Please wait a moment and try again.",
        code: "RATE_LIMITED",
      },
      {
        status: 429,
        headers: { "Retry-After": String(ipLimit.retryAfterSeconds) },
      }
    );
  }

  if (!isRazorpayConfigured()) {
    console.error("[create-order] Razorpay environment keys are missing.");
    return NextResponse.json(
      {
        error: "Online payments are temporarily unavailable.",
        code: "PAYMENTS_UNAVAILABLE",
      },
      { status: 503 }
    );
  }

  if (!isSupabaseAdminConfigured()) {
    console.error("[create-order] Supabase admin environment is not configured.");
    return NextResponse.json(
      {
        error: "Order service is temporarily unavailable.",
        code: "SERVICE_UNAVAILABLE",
      },
      { status: 503 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      {
        error: "Authentication service is temporarily unavailable.",
        code: "AUTH_UNAVAILABLE",
      },
      { status: 503 }
    );
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError && !isAuthMissingSessionError(authError)) {
    console.error("[create-order] Supabase auth.getUser error:", {
      name: authError.name,
      status: authError.status,
      message: authError.message,
    });
    return NextResponse.json(
      {
        error: "Unable to verify your session right now. Please try again.",
        code: "AUTH_UNAVAILABLE",
      },
      { status: 503 }
    );
  }

  if (!user) {
    return NextResponse.json(
      {
        error: "Please log in before completing checkout.",
        code: "AUTH_REQUIRED",
      },
      { status: 401 }
    );
  }

  // Per-user rate limit
  const userLimit = checkRateLimit(`create-order:user:${user.id}`, {
    limit: 10,
    windowMs: 60_000,
  });
  if (!userLimit.allowed) {
    return NextResponse.json(
      {
        error: "Too many checkout attempts. Please wait a minute and retry.",
        code: "RATE_LIMITED",
      },
      {
        status: 429,
        headers: { "Retry-After": String(userLimit.retryAfterSeconds) },
      }
    );
  }

  // Optional Idempotency-Key header (prevents duplicate orders on retries/double-clicks)
  const rawIdempotencyKey = request.headers.get("idempotency-key");
  let idempotencyKey: string | null = null;
  if (rawIdempotencyKey !== null && rawIdempotencyKey.trim() !== "") {
    const parsedKey = idempotencyKeySchema.safeParse(rawIdempotencyKey);
    if (!parsedKey.success) {
      return NextResponse.json(
        {
          error: "Invalid Idempotency-Key header format.",
          code: "INVALID_IDEMPOTENCY_KEY",
        },
        { status: 400 }
      );
    }
    idempotencyKey = parsedKey.data;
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

  const {
    items: rawItems,
    orderNote,
    addressId,
    expectedTotalPaise,
  } = parsed.data;

  // Read products with the user-scoped client so RLS enforces is_published = TRUE
  const productSlugs = Array.from(
    new Set(
      rawItems
        .filter((item) => item.itemType === "product")
        .map((item) => item.slug)
    )
  );

  const addressQuery = supabase
    .from("addresses")
    .select("*")
    .eq("user_id", user.id);

  const [profileRes, addressRes, productsRes] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    addressId
      ? addressQuery.eq("id", addressId).maybeSingle()
      : addressQuery
          .order("is_default", { ascending: false })
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
    productSlugs.length > 0
      ? supabase
          .from("products")
          .select(
            "id, slug, title, weight, price_paise, in_stock, is_published"
          )
          .in("slug", productSlugs)
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (profileRes.error || addressRes.error) {
    console.error("[create-order] Failed to load profile or address:", {
      profileError: profileRes.error?.message,
      addressError: addressRes.error?.message,
    });
    return NextResponse.json(
      {
        error: "Unable to load your account details right now.",
        code: "PROFILE_LOAD_FAILED",
      },
      { status: 500 }
    );
  }

  if (productsRes.error) {
    console.error("[create-order] Product lookup failed:", {
      message: productsRes.error.message,
      code: productsRes.error.code,
    });
    return NextResponse.json(
      {
        error: "Unable to verify product availability right now.",
        code: "PRODUCT_LOOKUP_FAILED",
      },
      { status: 500 }
    );
  }

  const profile = profileRes.data as ProfileRow | null;
  const address = addressRes.data as AddressRow | null;

  // Explicit addressId that does not exist or belongs to another user
  if (addressId && !address) {
    return NextResponse.json(
      {
        error: "Selected delivery address was not found.",
        code: "ADDRESS_NOT_FOUND",
      },
      { status: 404 }
    );
  }

  const productsBySlug = new Map<string, ProductPricingRecord>();
  for (const row of (productsRes.data ?? []) as ProductPricingRecord[]) {
    productsBySlug.set(row.slug, row);
  }

  // Server-authoritative pricing (merges duplicates, checks stock, zero-price & bounds)
  const priced = priceCheckoutItems(rawItems, productsBySlug);
  if (!priced.ok) {
    return NextResponse.json(
      { error: priced.error, code: "INVALID_ITEMS" },
      { status: 400 }
    );
  }

  const { summary } = priced;

  // Warn client instead of silently opening Razorpay if catalog prices changed
  if (
    expectedTotalPaise !== undefined &&
    expectedTotalPaise !== summary.totalPaise
  ) {
    return NextResponse.json(
      {
        code: "PRICE_CHANGED",
        expectedTotalPaise,
        serverTotalPaise: summary.totalPaise,
        updatedItems: summary.items
          .filter((item) => item.item_type === "product")
          .map((item) => ({
            itemType: item.item_type,
            slug: item.product_slug,
            unitPricePaise: item.unit_price_paise,
          })),
        error:
          "Product pricing was updated. Your cart has been refreshed — please review the new total and try again.",
      },
      { status: 409 }
    );
  }

  // Validate required customer contact & (for physical products) shipping address
  const missing: string[] = [];

  const customerEmail = (user.email || profile?.email || "").trim();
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

  let shippingSnapshot: ShippingAddressSnapshot;

  if (summary.requiresShippingAddress) {
    const hasCoreAddress = Boolean(
      address &&
        address.line1.trim() &&
        address.city.trim() &&
        address.state.trim() &&
        address.postal_code.trim() &&
        address.country.trim()
    );

    if (!hasCoreAddress) {
      missing.push("delivery address");
    } else if (address) {
      const normalizedCountry = address.country.trim().toLowerCase();
      if (!ALLOWED_SHIPPING_COUNTRIES.has(normalizedCountry)) {
        return NextResponse.json(
          {
            code: "UNSUPPORTED_SHIPPING_COUNTRY",
            error:
              "We currently ship within India only. Please update your delivery address or contact us for international shipping.",
          },
          { status: 400 }
        );
      }

      if (!isValidPostalCode(address.postal_code, address.country)) {
        missing.push("valid PIN code");
      }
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

    shippingSnapshot = {
      recipient_name: address.recipient_name.trim(),
      phone: phoneCheck.normalized,
      line1: address.line1.trim(),
      line2: address.line2.trim() || undefined,
      city: address.city.trim(),
      state: address.state.trim(),
      postal_code: address.postal_code.trim(),
      country: address.country.trim(),
    };
  } else {
    // Digital-only orders (gift cards / subscriptions) do not require a physical street address
    if (missing.length > 0 || !phoneCheck.valid) {
      return NextResponse.json(
        {
          code: "PROFILE_INCOMPLETE",
          missing,
          error: `Please complete your ${missing.join(", ")} in My Account before proceeding to payment.`,
        },
        { status: 400 }
      );
    }

    shippingSnapshot = {
      recipient_name: customerName,
      phone: phoneCheck.normalized,
      line1: "Digital Delivery",
      city: "N/A",
      state: "N/A",
      postal_code: "000000",
      country: "India",
    };
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    console.error("[create-order] Admin client returned null.");
    return NextResponse.json(
      {
        error: "Order service is temporarily unavailable.",
        code: "SERVICE_UNAVAILABLE",
      },
      { status: 503 }
    );
  }

  const { NEXT_PUBLIC_RAZORPAY_KEY_ID } = getPublicEnv();

  // Check for existing idempotent order before inserting a new one
  if (idempotencyKey) {
    const existingRes = await admin
      .from("orders")
      .select(
        "id, order_number, status, total_paise, currency, razorpay_order_id"
      )
      .eq("user_id", user.id)
      .eq("idempotency_key", idempotencyKey)
      .maybeSingle();

    if (existingRes.error) {
      console.error("[create-order] Idempotency lookup failed:", {
        message: existingRes.error.message,
        code: existingRes.error.code,
      });
      return NextResponse.json(
        {
          error: "Unable to process your order right now.",
          code: "ORDER_LOOKUP_FAILED",
        },
        { status: 500 }
      );
    }

    const existing = existingRes.data as Pick<
      OrderRow,
      | "id"
      | "order_number"
      | "status"
      | "total_paise"
      | "currency"
      | "razorpay_order_id"
    > | null;

    if (existing) {
      if (Number(existing.total_paise) !== summary.totalPaise) {
        return NextResponse.json(
          {
            error:
              "Your cart changed since the previous checkout attempt. Please try again.",
            code: "IDEMPOTENCY_KEY_CONFLICT",
          },
          { status: 409 }
        );
      }

      if (existing.status === "paid") {
        return NextResponse.json(
          {
            error: "This order has already been paid.",
            code: "ORDER_ALREADY_PAID",
            orderNumber: existing.order_number,
          },
          { status: 409 }
        );
      }

      if (existing.status === "pending" && existing.razorpay_order_id) {
        return NextResponse.json({
          orderId: existing.id,
          orderNumber: existing.order_number,
          razorpayOrderId: existing.razorpay_order_id,
          amountPaise: Number(existing.total_paise),
          currency: existing.currency,
          keyId: NEXT_PUBLIC_RAZORPAY_KEY_ID,
          prefill: {
            name: customerName,
            email: customerEmail,
            contact: phoneCheck.normalized,
          },
          reused: true,
        });
      }

      if (existing.status === "pending" && !existing.razorpay_order_id) {
        return NextResponse.json(
          {
            error:
              "Your checkout request is already being processed. Please wait a moment.",
            code: "ORDER_IN_PROGRESS",
          },
          { status: 409 }
        );
      }

      return NextResponse.json(
        {
          error:
            "Previous checkout attempt did not complete. Please click Checkout again.",
          code: "ORDER_ATTEMPT_CLOSED",
        },
        { status: 409 }
      );
    }
  }

  // Step A: Atomically create pending order + order_items in ONE Postgres transaction first
  const rpcItems = summary.items.map((item) => ({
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

  let createdOrder: { order_id: string; order_number: string } | null = null;

  for (let attempt = 1; attempt <= ORDER_NUMBER_MAX_RETRIES; attempt += 1) {
    const candidateOrderNumber = generateOrderNumber();

    const { data: rpcRows, error: rpcError } = await admin.rpc(
      "create_pending_order",
      {
        p_user_id: user.id,
        p_order_number: candidateOrderNumber,
        p_idempotency_key: idempotencyKey,
        p_customer_name: customerName,
        p_customer_email: customerEmail,
        p_customer_phone: phoneCheck.normalized,
        p_shipping_address: shippingSnapshot,
        p_order_note: orderNote,
        p_subtotal_paise: summary.subtotalPaise,
        p_shipping_paise: summary.shippingPaise,
        p_total_paise: summary.totalPaise,
        p_currency: summary.currency,
        p_items: rpcItems,
      }
    );

    if (!rpcError && Array.isArray(rpcRows) && rpcRows[0]) {
      createdOrder = rpcRows[0] as { order_id: string; order_number: string };
      break;
    }

    if (rpcError?.code === "23505") {
      const detail = `${rpcError.message ?? ""} ${rpcError.details ?? ""}`;
      if (detail.includes("idempotency")) {
        return NextResponse.json(
          {
            error:
              "Your checkout request is already being processed. Please wait a moment.",
            code: "ORDER_IN_PROGRESS",
          },
          { status: 409 }
        );
      }
      if (
        detail.includes("order_number") &&
        attempt < ORDER_NUMBER_MAX_RETRIES
      ) {
        continue;
      }
    }

    console.error("[create-order] Atomic order insert failed:", {
      attempt,
      code: rpcError?.code,
      message: rpcError?.message,
      details: rpcError?.details,
    });
    return NextResponse.json(
      {
        error: "Unable to create your order right now. Please try again.",
        code: "ORDER_SAVE_FAILED",
      },
      { status: 500 }
    );
  }

  if (!createdOrder) {
    console.error("[create-order] Exhausted order_number collision retries.");
    return NextResponse.json(
      {
        error: "Unable to create your order right now. Please try again.",
        code: "ORDER_SAVE_FAILED",
      },
      { status: 500 }
    );
  }

  // Step B: Create Razorpay order with timeout & response validation
  let razorpayOrderId: string;
  try {
    const rzpOrder = await createRazorpayOrderWithTimeout({
      amount: summary.totalPaise,
      currency: summary.currency,
      receipt: createdOrder.order_number,
      notes: {
        order_number: createdOrder.order_number,
        user_id: user.id,
      },
    });
    razorpayOrderId = rzpOrder.id;
  } catch (err) {
    const errorInfo = extractRazorpayErrorInfo(err);
    console.error("[create-order] Razorpay order creation failed:", {
      orderNumber: createdOrder.order_number,
      ...errorInfo,
    });

    // Mark the DB pending order as failed and check/log rollback errors
    const { error: failUpdateError } = await admin
      .from("orders")
      .update({ status: "failed" })
      .eq("id", createdOrder.order_id)
      .eq("status", "pending");

    if (failUpdateError) {
      console.error("[create-order] Failed to mark order as failed:", {
        orderId: createdOrder.order_id,
        message: failUpdateError.message,
      });
    }

    return NextResponse.json(
      {
        error: "Unable to initialize payment right now. Please try again.",
        code: "RAZORPAY_ORDER_FAILED",
      },
      { status: 502 }
    );
  }

  // Step C: Attach razorpay_order_id to the committed pending order
  const { error: attachError } = await admin
    .from("orders")
    .update({ razorpay_order_id: razorpayOrderId })
    .eq("id", createdOrder.order_id)
    .eq("status", "pending");

  if (attachError) {
    console.error("[create-order] Failed to attach razorpay_order_id:", {
      orderId: createdOrder.order_id,
      orderNumber: createdOrder.order_number,
      razorpayOrderId,
      message: attachError.message,
    });
    return NextResponse.json(
      {
        error: "Unable to finalize your order right now. Please try again.",
        code: "ORDER_UPDATE_FAILED",
      },
      { status: 500 }
    );
  }

  return NextResponse.json({
    orderId: createdOrder.order_id,
    orderNumber: createdOrder.order_number,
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
