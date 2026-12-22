import { NextResponse } from "next/server";
import { z } from "zod";
import { isRazorpayConfigured, isSupabaseAdminConfigured } from "@/lib/env";
import {
  extractRazorpayErrorInfo,
  fetchRazorpayPaymentWithTimeout,
  verifyRazorpayPaymentSignature,
} from "@/lib/razorpay";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const verifySchema = z.object({
  razorpay_order_id: z.string().trim().min(1),
  razorpay_payment_id: z.string().trim().min(1),
  razorpay_signature: z.string().trim().min(1),
});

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

export async function POST(request: Request) {
  if (!isRazorpayConfigured() || !isSupabaseAdminConfigured()) {
    console.error("[verify-payment] Payment verification service unconfigured.");
    return NextResponse.json(
      { error: "Payment verification is temporarily unavailable." },
      { status: 503 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Authentication service is temporarily unavailable." },
      { status: 503 }
    );
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError && !isAuthMissingSessionError(authError)) {
    console.error("[verify-payment] auth.getUser error:", {
      name: authError.name,
      status: authError.status,
    });
    return NextResponse.json(
      { error: "Unable to verify your session right now." },
      { status: 503 }
    );
  }

  if (!user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const parsed = verifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Missing Razorpay verification fields." },
      { status: 400 }
    );
  }

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
    parsed.data;

  const isSignatureValid = verifyRazorpayPaymentSignature({
    razorpayOrderId: razorpay_order_id,
    razorpayPaymentId: razorpay_payment_id,
    razorpaySignature: razorpay_signature,
  });

  if (!isSignatureValid) {
    return NextResponse.json(
      { error: "Invalid payment signature verification." },
      { status: 400 }
    );
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "Payment verification is temporarily unavailable." },
      { status: 503 }
    );
  }

  const { data: order, error: lookupError } = await admin
    .from("orders")
    .select("id, user_id, order_number, status, total_paise, currency, paid_at")
    .eq("razorpay_order_id", razorpay_order_id)
    .maybeSingle();

  if (lookupError) {
    console.error("[verify-payment] Order lookup error:", {
      message: lookupError.message,
    });
    return NextResponse.json(
      { error: "Unable to verify order right now." },
      { status: 500 }
    );
  }

  if (!order) {
    return NextResponse.json(
      { error: "Order not found for this payment." },
      { status: 404 }
    );
  }

  if (order.user_id !== user.id) {
    return NextResponse.json(
      { error: "You are not authorized to verify this order." },
      { status: 403 }
    );
  }

  if (order.status === "paid") {
    return NextResponse.json({
      ok: true,
      orderNumber: order.order_number,
    });
  }

  if (order.status === "cancelled" || order.status === "refunded") {
    return NextResponse.json(
      { error: "This order is no longer eligible for payment confirmation." },
      { status: 409 }
    );
  }

  // Confirm captured/authorized status, amount, currency, and order link directly with Razorpay
  try {
    const payment = await fetchRazorpayPaymentWithTimeout(razorpay_payment_id);
    const paidAmount = Number(payment?.amount);
    const paidStatus = payment?.status;

    if (
      payment?.order_id !== razorpay_order_id ||
      !Number.isFinite(paidAmount) ||
      paidAmount !== Number(order.total_paise) ||
      payment?.currency !== order.currency ||
      (paidStatus !== "captured" && paidStatus !== "authorized")
    ) {
      console.error("[verify-payment] Payment mismatch with order:", {
        orderId: order.id,
        expectedAmount: order.total_paise,
        paidAmount,
        expectedCurrency: order.currency,
        paidCurrency: payment?.currency,
        paidStatus,
      });
      return NextResponse.json(
        { error: "Payment details do not match this order." },
        { status: 400 }
      );
    }
  } catch (err) {
    console.error("[verify-payment] Razorpay payment fetch failed:", {
      orderId: order.id,
      ...extractRazorpayErrorInfo(err),
    });
    return NextResponse.json(
      { error: "Unable to confirm payment status right now. Please try again." },
      { status: 502 }
    );
  }

  // Guard update in SQL so concurrent webhook/cancellation never gets overwritten
  const { error: updateError } = await admin
    .from("orders")
    .update({
      status: "paid",
      razorpay_payment_id,
      razorpay_signature,
      paid_at: order.paid_at ?? new Date().toISOString(),
    })
    .eq("id", order.id)
    .in("status", ["pending", "failed"]);

  if (updateError) {
    console.error("[verify-payment] Order update failed:", {
      orderId: order.id,
      message: updateError.message,
    });
    return NextResponse.json(
      { error: "Unable to update order status right now." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    orderNumber: order.order_number,
  });
}
