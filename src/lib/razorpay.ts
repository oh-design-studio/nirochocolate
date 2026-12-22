import "server-only";
import crypto from "crypto";
import Razorpay from "razorpay";
import { getPublicEnv, getServerEnv, isRazorpayConfigured } from "@/lib/env";

const DEFAULT_RAZORPAY_TIMEOUT_MS = 15_000;

let cachedClient: Razorpay | null = null;
let cachedKeyFingerprint: string | null = null;

/** Returns a server-only Razorpay SDK instance configured with env keys. */
export function getRazorpayClient(): Razorpay {
  if (!isRazorpayConfigured()) {
    throw new Error("Razorpay client is not configured.");
  }

  const { NEXT_PUBLIC_RAZORPAY_KEY_ID } = getPublicEnv();
  const { RAZORPAY_KEY_SECRET } = getServerEnv();
  const fingerprint = `${NEXT_PUBLIC_RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET.length}`;

  if (!cachedClient || cachedKeyFingerprint !== fingerprint) {
    cachedClient = new Razorpay({
      key_id: NEXT_PUBLIC_RAZORPAY_KEY_ID,
      key_secret: RAZORPAY_KEY_SECRET,
    });
    cachedKeyFingerprint = fingerprint;
  }

  return cachedClient;
}

export interface SafeRazorpayErrorInfo {
  type: "timeout" | "sdk_http" | "error" | "unknown";
  statusCode?: number;
  razorpayCode?: string;
  description?: string;
}

/** Extracts safe structured error metadata from Razorpay SDK rejections without exposing secrets. */
export function extractRazorpayErrorInfo(err: unknown): SafeRazorpayErrorInfo {
  if (err instanceof Error && err.name === "TimeoutError") {
    return { type: "timeout", description: err.message };
  }

  if (err && typeof err === "object" && !(err instanceof Error)) {
    const sdkErr = err as {
      statusCode?: unknown;
      error?: { code?: unknown; description?: unknown };
    };
    return {
      type: "sdk_http",
      statusCode:
        typeof sdkErr.statusCode === "number" ? sdkErr.statusCode : undefined,
      razorpayCode:
        typeof sdkErr.error?.code === "string" ? sdkErr.error.code : undefined,
      description:
        typeof sdkErr.error?.description === "string"
          ? sdkErr.error.description
          : undefined,
    };
  }

  if (err instanceof Error) {
    return {
      type: "error",
      description: err.message,
    };
  }

  return { type: "unknown" };
}

export async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs = DEFAULT_RAZORPAY_TIMEOUT_MS,
  label = "Razorpay request"
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      const err = new Error(`${label} timed out after ${timeoutMs}ms.`);
      err.name = "TimeoutError";
      reject(err);
    }, timeoutMs);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/** Creates a Razorpay order with timeout and strict validation of returned id/amount/currency. */
export async function createRazorpayOrderWithTimeout(params: {
  amount: number;
  currency: string;
  receipt: string;
  notes: Record<string, string>;
}): Promise<{ id: string; amount: number; currency: string }> {
  const razorpay = getRazorpayClient();
  const rzpOrder = await withTimeout(
    razorpay.orders.create({
      amount: params.amount,
      currency: params.currency,
      receipt: params.receipt,
      notes: params.notes,
    }),
    DEFAULT_RAZORPAY_TIMEOUT_MS,
    "Razorpay orders.create"
  );

  const returnedAmount = Number(rzpOrder?.amount);
  if (
    typeof rzpOrder?.id !== "string" ||
    rzpOrder.id.trim() === "" ||
    !Number.isFinite(returnedAmount) ||
    returnedAmount !== params.amount ||
    rzpOrder.currency !== params.currency
  ) {
    throw new Error("Razorpay returned an unexpected order payload.");
  }

  return {
    id: rzpOrder.id,
    amount: returnedAmount,
    currency: rzpOrder.currency,
  };
}

/** Fetches a Razorpay payment with timeout to verify amount, currency, order link, and status. */
export async function fetchRazorpayPaymentWithTimeout(paymentId: string) {
  const razorpay = getRazorpayClient();
  return withTimeout(
    razorpay.payments.fetch(paymentId),
    DEFAULT_RAZORPAY_TIMEOUT_MS,
    "Razorpay payments.fetch"
  );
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
