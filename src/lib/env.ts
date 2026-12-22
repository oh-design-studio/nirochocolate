import { z } from "zod";

const isPlaceholderValue = (val?: string | null): boolean => {
  if (!val) return true;
  const trimmed = val.trim().toLowerCase();
  return (
    trimmed === "" ||
    trimmed.includes("placeholder") ||
    trimmed.includes("your-project-ref") ||
    trimmed.includes("your-supabase") ||
    trimmed.includes("your-key-id") ||
    trimmed.includes("your-razorpay")
  );
};

const safeSiteUrlSchema = z
  .string()
  .url()
  .catch("http://localhost:3000");

const publicEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: safeSiteUrlSchema,
  NEXT_PUBLIC_SUPABASE_URL: z.string().default(""),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().default(""),
  NEXT_PUBLIC_RAZORPAY_KEY_ID: z.string().default(""),
});

const serverEnvSchema = z.object({
  SUPABASE_SERVICE_ROLE_KEY: z.string().default(""),
  RAZORPAY_KEY_SECRET: z.string().default(""),
  RAZORPAY_WEBHOOK_SECRET: z.string().default(""),
});

export function getPublicEnv() {
  return publicEnvSchema.parse({
    NEXT_PUBLIC_SITE_URL:
      process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    NEXT_PUBLIC_SUPABASE_URL: (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim(),
    NEXT_PUBLIC_SUPABASE_ANON_KEY: (
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
    ).trim(),
    NEXT_PUBLIC_RAZORPAY_KEY_ID: (
      process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || ""
    ).trim(),
  });
}

export function getServerEnv() {
  return serverEnvSchema.parse({
    SUPABASE_SERVICE_ROLE_KEY: (
      process.env.SUPABASE_SERVICE_ROLE_KEY || ""
    ).trim(),
    RAZORPAY_KEY_SECRET: (process.env.RAZORPAY_KEY_SECRET || "").trim(),
    RAZORPAY_WEBHOOK_SECRET: (process.env.RAZORPAY_WEBHOOK_SECRET || "").trim(),
  });
}

export function isSupabaseConfigured(): boolean {
  const pub = getPublicEnv();
  return (
    !isPlaceholderValue(pub.NEXT_PUBLIC_SUPABASE_URL) &&
    !isPlaceholderValue(pub.NEXT_PUBLIC_SUPABASE_ANON_KEY) &&
    pub.NEXT_PUBLIC_SUPABASE_URL.startsWith("http")
  );
}

export function isSupabaseAdminConfigured(): boolean {
  const srv = getServerEnv();
  return (
    isSupabaseConfigured() &&
    !isPlaceholderValue(srv.SUPABASE_SERVICE_ROLE_KEY)
  );
}

export function isRazorpayConfigured(): boolean {
  const pub = getPublicEnv();
  const srv = getServerEnv();
  return (
    !isPlaceholderValue(pub.NEXT_PUBLIC_RAZORPAY_KEY_ID) &&
    !isPlaceholderValue(srv.RAZORPAY_KEY_SECRET)
  );
}

export function isRazorpayWebhookConfigured(): boolean {
  const srv = getServerEnv();
  return !isPlaceholderValue(srv.RAZORPAY_WEBHOOK_SECRET);
}
