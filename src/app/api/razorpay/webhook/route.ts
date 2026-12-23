import { NextResponse } from "next/server";
import {
  isRazorpayWebhookConfigured,
  isSupabaseAdminConfigured,
} from "@/lib/env";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

interface RazorpayWebhookPaymentEntity {
  id?: string;
  order_id?: string;
  amount?: number;
  currency?: string;
  status?: string;
}

interface RazorpayWebhookOrderEntity {
  id?: string;
  amount?: number;
  amount_paid?: number;
  currency?: string;
  status?: string;
}

interface RazorpayWebhookRefundEntity {
  id?: string;
  payment_id?: string;
  amount?: number;
  currency?: string;
  status?: string;
}

interface RazorpayWebhookPayload {
  event?: string;
  payload?: {
    payment?: {
      entity?: RazorpayWebhookPaymentEntity;
    };
    order?: {
      entity?: RazorpayWebhookOrderEntity;
    };
    refund?: {
      entity?: RazorpayWebhookRefundEntity;
    };
  };
}

/**
 * Server-to-server Razorpay webhook listener.
 * Handles payment.captured, order.paid, payment.failed, and refund.processed idempotently
 * with HMAC-SHA256 signature verification, amount/currency checks, and SQL status guards.
 */
export async function POST(request: Request) {
  if (!isRazorpayWebhookConfigured() || !isSupabaseAdminConfigured()) {
    console.error("[razorpay:webhook] Webhook service is not configured.");
    return NextResponse.json(
      { error: "Webhook service is temporarily unavailable." },
      { status: 503 }
    );
  }

  // Read exact raw body text BEFORE parsing JSON so HMAC matches byte-for-byte
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature");
  const eventId = request.headers.get("x-razorpay-event-id") ?? "unknown";

  if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
    console.warn("[razorpay:webhook] Invalid signature rejected.", { eventId });
    return NextResponse.json(
      { error: "Invalid webhook signature." },
      { status: 400 }
    );
  }

  let body: RazorpayWebhookPayload;
  try {
    body = JSON.parse(rawBody) as RazorpayWebhookPayload;
  } catch {
    console.warn("[razorpay:webhook] Malformed JSON body.", { eventId });
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const event = body.event;
  if (!event) {
    return NextResponse.json({ received: true, ignored: true });
  }

  const paymentEntity = body.payload?.payment?.entity;
  const orderEntity = body.payload?.order?.entity;
  const refundEntity = body.payload?.refund?.entity;

  const admin = createSupabaseAdminClient();
  if (!admin) {
    console.error("[razorpay:webhook] Admin client unavailable.", { eventId });
    return NextResponse.json(
      { error: "Webhook service is temporarily unavailable." },
      { status: 503 }
    );
  }

  // ---------------------------------------------------------------------------
  // 1. payment.captured / order.paid
  // ---------------------------------------------------------------------------
  if (event === "payment.captured" || event === "order.paid") {
    const razorpayOrderId = paymentEntity?.order_id ?? orderEntity?.id;
    const razorpayPaymentId = paymentEntity?.id ?? null;

    if (!razorpayOrderId) {
      return NextResponse.json({ received: true, ignored: true });
    }

    const { data: order, error: lookupError } = await admin
      .from("orders")
      .select(
        "id, status, total_paise, currency, razorpay_payment_id, paid_at"
      )
      .eq("razorpay_order_id", razorpayOrderId)
      .maybeSingle();

    if (lookupError) {
      console.error("[razorpay:webhook] Order lookup failed.", {
        eventId,
        event,
        code: lookupError.code,
      });
      return NextResponse.json(
        { error: "Unable to process webhook event." },
        { status: 500 }
      );
    }

    // Ignore events from unrelated orders (e.g. another app on the same Razorpay account)
    if (!order) {
      return NextResponse.json({ received: true, ignored: true });
    }

    if (order.status === "paid") {
      return NextResponse.json({ received: true, duplicate: true });
    }

    if (order.status === "cancelled" || order.status === "refunded") {
      console.warn(
        "[razorpay:webhook] Ignoring payment event for terminal order status.",
        { eventId, event, orderId: order.id, status: order.status }
      );
      return NextResponse.json({
        received: true,
        ignored: true,
        reason: "terminal_status",
      });
    }

    const expectedAmount = Number(order.total_paise);
    const expectedCurrency = order.currency;

    let isPaymentValid = false;
    if (event === "payment.captured") {
      const paidAmount = Number(paymentEntity?.amount);
      isPaymentValid =
        paymentEntity?.status === "captured" &&
        Number.isFinite(paidAmount) &&
        paidAmount === expectedAmount &&
        paymentEntity?.currency === expectedCurrency;
    } else {
      const orderAmountPaid = Number(orderEntity?.amount_paid);
      const orderMatches =
        Number.isFinite(orderAmountPaid) &&
        orderAmountPaid === expectedAmount &&
        orderEntity?.currency === expectedCurrency;

      const paymentMatches =
        !paymentEntity ||
        ((paymentEntity.status === undefined ||
          paymentEntity.status === "captured") &&
          (paymentEntity.amount === undefined ||
            Number(paymentEntity.amount) === expectedAmount) &&
          (paymentEntity.currency === undefined ||
            paymentEntity.currency === expectedCurrency));

      isPaymentValid = orderMatches && paymentMatches;
    }

    if (!isPaymentValid) {
      console.error("[razorpay:webhook] Payment verification mismatch.", {
        eventId,
        event,
        orderId: order.id,
        expectedAmount,
        expectedCurrency,
        paymentAmount: paymentEntity?.amount,
        paymentCurrency: paymentEntity?.currency,
        paymentStatus: paymentEntity?.status,
        orderAmountPaid: orderEntity?.amount_paid,
        orderCurrency: orderEntity?.currency,
      });
      return NextResponse.json({
        received: true,
        ignored: true,
        reason: "verification_mismatch",
      });
    }

    // Atomic SQL guard prevents reverting cancelled/refunded orders under race conditions
    const { error: updateError } = await admin
      .from("orders")
      .update({
        status: "paid",
        razorpay_payment_id: razorpayPaymentId ?? order.razorpay_payment_id,
        paid_at: order.paid_at ?? new Date().toISOString(),
      })
      .eq("id", order.id)
      .in("status", ["pending", "failed"]);

    if (updateError) {
      console.error("[razorpay:webhook] Order paid update failed.", {
        eventId,
        event,
        orderId: order.id,
        code: updateError.code,
      });
      return NextResponse.json(
        { error: "Unable to process webhook event." },
        { status: 500 }
      );
    }

    return NextResponse.json({ received: true, handled: event });
  }

  // ---------------------------------------------------------------------------
  // 2. payment.failed
  // ---------------------------------------------------------------------------
  if (event === "payment.failed") {
    const razorpayOrderId = paymentEntity?.order_id ?? orderEntity?.id;
    const razorpayPaymentId = paymentEntity?.id ?? null;

    if (!razorpayOrderId) {
      return NextResponse.json({ received: true, ignored: true });
    }

    const { data: order, error: lookupError } = await admin
      .from("orders")
      .select("id, status")
      .eq("razorpay_order_id", razorpayOrderId)
      .maybeSingle();

    if (lookupError) {
      console.error("[razorpay:webhook] Order lookup failed.", {
        eventId,
        event,
        code: lookupError.code,
      });
      return NextResponse.json(
        { error: "Unable to process webhook event." },
        { status: 500 }
      );
    }

    if (!order) {
      return NextResponse.json({ received: true, ignored: true });
    }

    if (order.status === "pending") {
      const { error: updateError } = await admin
        .from("orders")
        .update({
          status: "failed",
          razorpay_payment_id: razorpayPaymentId,
        })
        .eq("id", order.id)
        .eq("status", "pending");

      if (updateError) {
        console.error("[razorpay:webhook] Order failed update error.", {
          eventId,
          event,
          orderId: order.id,
          code: updateError.code,
        });
        return NextResponse.json(
          { error: "Unable to process webhook event." },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ received: true, handled: event });
  }

  // ---------------------------------------------------------------------------
  // 3. refund.processed
  // ---------------------------------------------------------------------------
  if (event === "refund.processed") {
    const razorpayOrderId = paymentEntity?.order_id ?? null;
    const razorpayPaymentId =
      refundEntity?.payment_id ?? paymentEntity?.id ?? null;

    if (!razorpayOrderId && !razorpayPaymentId) {
      return NextResponse.json({ received: true, ignored: true });
    }

    const baseQuery = admin
      .from("orders")
      .select("id, status, total_paise, currency");

    const { data: order, error: lookupError } = razorpayOrderId
      ? await baseQuery.eq("razorpay_order_id", razorpayOrderId).maybeSingle()
      : await baseQuery
          .eq("razorpay_payment_id", razorpayPaymentId!)
          .maybeSingle();

    if (lookupError) {
      console.error("[razorpay:webhook] Refund order lookup failed.", {
        eventId,
        event,
        code: lookupError.code,
      });
      return NextResponse.json(
        { error: "Unable to process webhook event." },
        { status: 500 }
      );
    }

    if (!order) {
      return NextResponse.json({ received: true, ignored: true });
    }

    if (order.status === "refunded") {
      return NextResponse.json({ received: true, duplicate: true });
    }

    const refundAmount = Number(refundEntity?.amount);
    const refundCurrency = refundEntity?.currency;
    const refundStatus = refundEntity?.status;

    if (
      (refundStatus !== undefined && refundStatus !== "processed") ||
      (refundCurrency !== undefined && refundCurrency !== order.currency) ||
      !Number.isFinite(refundAmount) ||
      refundAmount <= 0
    ) {
      console.error("[razorpay:webhook] Invalid refund payload.", {
        eventId,
        orderId: order.id,
        refundStatus,
        refundCurrency,
        refundAmount: refundEntity?.amount,
      });
      return NextResponse.json({
        received: true,
        ignored: true,
        reason: "invalid_refund_payload",
      });
    }

    // Only transition to "refunded" on full refunds; log partial refunds without closing the order
    if (refundAmount < Number(order.total_paise)) {
      console.info("[razorpay:webhook] Partial refund processed.", {
        eventId,
        orderId: order.id,
        refundId: refundEntity?.id,
        refundAmount,
        orderTotal: order.total_paise,
      });
      return NextResponse.json({
        received: true,
        ignored: true,
        reason: "partial_refund",
      });
    }

    const { error: updateError } = await admin
      .from("orders")
      .update({
        status: "refunded",
      })
      .eq("id", order.id)
      .eq("status", "paid");

    if (updateError) {
      console.error("[razorpay:webhook] Refund status update failed.", {
        eventId,
        orderId: order.id,
        code: updateError.code,
      });
      return NextResponse.json(
        { error: "Unable to process webhook event." },
        { status: 500 }
      );
    }

    return NextResponse.json({ received: true, handled: event });
  }

  return NextResponse.json({ received: true, ignored: true });
}
