import "server-only";
import crypto from "crypto";
import Razorpay from "razorpay";
import { getPublicEnv, getServerEnv, isRazorpayConfigured } from "@/lib/env";

let cachedClient: Razorpay | null = null;

/** Returns a server-only Razorpay SDK instance configured with env keys. */
export function getRazorpayClient(): Razorpay {
  if (!isRazorpayConfigured()) {
    throw new Error(
      "Razorpay is not configured. Set NEXT_PUBLIC_RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local."
    );
  }

  if (!cachedClient) {
    const { NEXT_PUBLIC_RAZORPAY_KEY_ID } = getPublicEnv();
    const { RAZORPAY_KEY_SECRET } = getServerEnv();

    cachedClient = new Razorpay({
      key_id: NEXT_PUBLIC_RAZORPAY_KEY_ID,
      key_secret: RAZORPAY_KEY_SECRET,
    });
  }

  return cachedClient;
}

function timingSafeHexEqual(expectedHex: string, receivedHex: string): boolean {
  const trimmed = receivedHex.trim().toLowerCase();
  if (!/^[0-9a-f]+$/.test(trimmed)) return false;

  const expectedBuf = Buffer.from(expectedHex, "hex");
  const receivedBuf = Buffer.from(trimmed, "hex");

  if (expectedBuf.length !== receivedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

/** Verifies the Checkout callback signature: HMAC-SHA256(order_id|payment_id, RAZORPAY_KEY_SECRET). */
export function verifyRazorpayPaymentSignature(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}): boolean {
  const { RAZORPAY_KEY_SECRET } = getServerEnv();
  if (!RAZORPAY_KEY_SECRET) return false;

  const payload = `${params.razorpayOrderId}|${params.razorpayPaymentId}`;
  const expectedHex = crypto
    .createHmac("sha256", RAZORPAY_KEY_SECRET)
    .update(payload)
    .digest("hex");

  return timingSafeHexEqual(expectedHex, params.razorpaySignature);
}

/** Verifies the webhook `x-razorpay-signature` header against the raw request body. */
export function verifyRazorpayWebhookSignature(
  rawBody: string,
  signatureHeader: string | null
): boolean {
  const { RAZORPAY_WEBHOOK_SECRET } = getServerEnv();
  if (!RAZORPAY_WEBHOOK_SECRET || !signatureHeader) return false;

  const expectedHex = crypto
    .createHmac("sha256", RAZORPAY_WEBHOOK_SECRET)
    .update(rawBody)
    .digest("hex");

  return timingSafeHexEqual(expectedHex, signatureHeader);
}
