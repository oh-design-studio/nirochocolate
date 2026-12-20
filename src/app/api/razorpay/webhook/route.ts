import { NextResponse } from "next/server";
import {
  isRazorpayWebhookConfigured,
  isSupabaseAdminConfigured,
} from "@/lib/env";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

interface RazorpayWebhookPayload {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        status?: string;
      };
    };
    order?: {
      entity?: {
        id?: string;
        status?: string;
      };
    };
  };
}

/**
 * Server-to-server Razorpay webhook listener.
 * Handles payment.captured, order.paid, and payment.failed idempotently.
 */
export async function POST(request: Request) {
  if (!isRazorpayWebhookConfigured()) {
    return NextResponse.json(
      { error: "RAZORPAY_WEBHOOK_SECRET is not configured." },
      { status: 503 }
    );
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Database admin client is not configured." },
      { status: 503 }
    );
  }

  // Must read exact raw text BEFORE parsing JSON so HMAC verification matches byte-for-byte
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature");

  if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
    return NextResponse.json(
      { error: "Invalid webhook signature." },
      { status: 400 }
    );
  }

  let body: RazorpayWebhookPayload;
  try {
    body = JSON.parse(rawBody) as RazorpayWebhookPayload;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const event = body.event;
  const paymentEntity = body.payload?.payment?.entity;
  const orderEntity = body.payload?.order?.entity;

  const razorpayOrderId = paymentEntity?.order_id ?? orderEntity?.id;
  const razorpayPaymentId = paymentEntity?.id ?? null;

  if (!event || !razorpayOrderId) {
    return NextResponse.json({ received: true, ignored: true });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "Database admin client unavailable." },
      { status: 503 }
    );
  }

  if (event === "payment.captured" || event === "order.paid") {
    const { data: order, error: lookupError } = await admin
      .from("orders")
      .select("id, status, razorpay_payment_id, paid_at")
      .eq("razorpay_order_id", razorpayOrderId)
      .maybeSingle();

    if (lookupError) {
      return NextResponse.json({ error: lookupError.message }, { status: 500 });
    }

    // Ignore events belonging to unrelated orders (e.g. another project on same Razorpay account)
    if (!order) {
      return NextResponse.json({ received: true, ignored: true });
    }

    // Idempotent: do not overwrite already-paid order unnecessarily
    if (order.status !== "paid") {
      const { error: updateError } = await admin
        .from("orders")
        .update({
          status: "paid",
          razorpay_payment_id: razorpayPaymentId ?? order.razorpay_payment_id,
          paid_at: order.paid_at ?? new Date().toISOString(),
        })
        .eq("id", order.id);

      if (updateError) {
        return NextResponse.json(
          { error: updateError.message },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ received: true, handled: event });
  }

  if (event === "payment.failed") {
    const { data: order, error: lookupError } = await admin
      .from("orders")
      .select("id, status")
      .eq("razorpay_order_id", razorpayOrderId)
      .maybeSingle();

    if (lookupError) {
      return NextResponse.json({ error: lookupError.message }, { status: 500 });
    }

    if (!order) {
      return NextResponse.json({ received: true, ignored: true });
    }

    // Only mark pending orders as failed — never downgrade a paid order if an earlier attempt failed
    if (order.status === "pending") {
      const { error: updateError } = await admin
        .from("orders")
        .update({
          status: "failed",
          razorpay_payment_id: razorpayPaymentId,
        })
        .eq("id", order.id);

      if (updateError) {
        return NextResponse.json(
          { error: updateError.message },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ received: true, handled: event });
  }

  return NextResponse.json({ received: true, ignored: true });
}
