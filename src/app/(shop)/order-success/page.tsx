import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { AlertCircle, CheckCircle2, Clock, XCircle } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { FooterSection } from "@/components/sections/FooterSection";
import { FloatingActionButtons } from "@/components/floating-action-buttons";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { OrderWithItems } from "@/types/database";

export const metadata: Metadata = {
  title: "Order Confirmed | Niro Chocolate",
  description: "Thank you for your order.",
};

function formatPaise(paise: number): string {
  return `₹${(paise / 100).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

async function OrderSuccessContent({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  await io();
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect("/login?error=supabase_unconfigured");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { order: orderNumber } = await searchParams;

  if (!user) {
    const nextPath = orderNumber
      ? `/order-success?order=${encodeURIComponent(orderNumber)}`
      : "/account";
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  if (!orderNumber) {
    redirect("/account");
  }

  const { data } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("order_number", orderNumber)
    .eq("user_id", user.id)
    .maybeSingle();

  const order = data as OrderWithItems | null;

  if (!order) {
    return (
      <section className="relative z-20 w-full flex-1 bg-[#F6F4EF] text-neutral-900 py-20 px-4 sm:px-6 lg:px-12">
        <div className="max-w-[640px] mx-auto bg-white border border-neutral-200 p-8 sm:p-10 text-center space-y-5">
          <h1 className="font-serif text-3xl text-neutral-900">
            Order Not Found
          </h1>
          <p className="font-mulish text-sm text-neutral-600">
            We couldn&rsquo;t locate order{" "}
            <span className="font-medium text-neutral-900">{orderNumber}</span>{" "}
            on your account.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/account"
              className="px-6 h-10 bg-[#181818] hover:bg-black text-white font-mulish text-xs uppercase tracking-[0.14em] inline-flex items-center justify-center transition-colors"
            >
              View My Account
            </Link>
            <Link
              href="/shop"
              className="px-6 h-10 border border-neutral-300 hover:border-neutral-900 text-neutral-900 font-mulish text-xs uppercase tracking-[0.14em] inline-flex items-center justify-center transition-colors"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const statusMeta = {
    paid: {
      eyebrow: "Payment Confirmed",
      heading: "Thank You for Your Order",
      totalLabel: "Total Paid",
      icon: (
        <CheckCircle2
          className="w-12 h-12 text-emerald-700"
          strokeWidth={1.5}
        />
      ),
    },
    pending: {
      eyebrow: "Awaiting Payment Confirmation",
      heading: "Your Order Is Pending",
      totalLabel: "Amount Due",
      icon: <Clock className="w-12 h-12 text-amber-600" strokeWidth={1.5} />,
    },
    failed: {
      eyebrow: "Payment Failed",
      heading: "Payment Did Not Complete",
      totalLabel: "Order Total",
      icon: <XCircle className="w-12 h-12 text-red-600" strokeWidth={1.5} />,
    },
    cancelled: {
      eyebrow: "Order Cancelled",
      heading: "This Order Was Cancelled",
      totalLabel: "Order Total",
      icon: (
        <AlertCircle className="w-12 h-12 text-neutral-500" strokeWidth={1.5} />
      ),
    },
    refunded: {
      eyebrow: "Payment Refunded",
      heading: "Your Order Was Refunded",
      totalLabel: "Refunded Amount",
      icon: (
        <AlertCircle className="w-12 h-12 text-sky-700" strokeWidth={1.5} />
      ),
    },
  }[order.status];

  return (
    <section className="relative z-20 w-full flex-1 bg-[#F6F4EF] text-neutral-900 py-14 sm:py-20 px-4 sm:px-6 lg:px-12">
      <div className="max-w-[740px] mx-auto bg-white border border-neutral-200 p-6 sm:p-10 space-y-7">
        <div className="flex flex-col items-center text-center gap-3 pb-6 border-b border-neutral-200">
          {statusMeta.icon}
          <p className="font-mulish text-[11px] uppercase tracking-[0.16em] text-neutral-500">
            {statusMeta.eyebrow}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-neutral-900">
            {statusMeta.heading}
          </h1>
          <p className="font-mulish text-sm text-neutral-600">
            Order{" "}
            <strong className="text-neutral-900">{order.order_number}</strong>
            {order.razorpay_payment_id ? (
              <>
                {" "}
                &middot; Payment ID:{" "}
                <span className="font-mono text-xs text-neutral-800">
                  {order.razorpay_payment_id}
                </span>
              </>
            ) : null}
          </p>
        </div>

        {/* Line Items */}
        <div className="space-y-3">
          <h2 className="font-serif text-lg text-neutral-900">Order Summary</h2>
          <ul className="divide-y divide-neutral-200 border-y border-neutral-200 font-mulish text-sm">
            {order.order_items.map((item) => (
              <li
                key={item.id}
                className="py-3 flex items-start justify-between gap-4"
              >
                <div>
                  <p className="text-neutral-900 font-medium">
                    {item.quantity} &times; {item.title}
                  </p>
                  {item.subtitle && (
                    <p className="text-xs text-neutral-500 mt-0.5">
                      {item.subtitle}
                    </p>
                  )}
                </div>
                <span className="text-neutral-900 whitespace-nowrap">
                  {formatPaise(item.line_total_paise)}
                </span>
              </li>
            ))}
          </ul>

          <div className="space-y-1.5 font-mulish text-sm pt-2">
            <div className="flex justify-between text-neutral-600">
              <span>Subtotal</span>
              <span>{formatPaise(order.subtotal_paise)}</span>
            </div>
            <div className="flex justify-between text-neutral-600">
              <span>Shipping</span>
              <span>
                {order.shipping_paise === 0
                  ? "₹0.00"
                  : formatPaise(order.shipping_paise)}
              </span>
            </div>
            <div className="flex justify-between font-semibold text-neutral-900 text-base pt-2 border-t border-neutral-200">
              <span>{statusMeta.totalLabel}</span>
              <span>{formatPaise(order.total_paise)}</span>
            </div>
          </div>
        </div>

        {/* Delivery Details & Note */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 text-sm font-mulish text-neutral-700">
          <div>
            <h2 className="font-serif text-lg text-neutral-900 mb-2">
              Delivery Address
            </h2>
            <p className="font-medium text-neutral-900">
              {order.shipping_address.recipient_name}
            </p>
            <p>
              {order.shipping_address.line1}
              {order.shipping_address.line2
                ? `, ${order.shipping_address.line2}`
                : ""}
            </p>
            <p>
              {order.shipping_address.city}, {order.shipping_address.state}{" "}
              {order.shipping_address.postal_code}
            </p>
            <p>{order.shipping_address.country}</p>
            <p className="text-xs text-neutral-500 mt-1">
              {order.customer_phone}
            </p>
          </div>

          {order.order_note && (
            <div>
              <h2 className="font-serif text-lg text-neutral-900 mb-2">
                Order Note
              </h2>
              <p className="text-neutral-700 whitespace-pre-wrap">
                {order.order_note}
              </p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3 pt-4 border-t border-neutral-200">
          <Link
            href="/account"
            className="px-6 h-10 bg-[#181818] hover:bg-black text-white font-mulish text-xs uppercase tracking-[0.14em] inline-flex items-center justify-center transition-colors"
          >
            View Order History
          </Link>
          <Link
            href="/shop"
            className="px-6 h-10 border border-neutral-300 hover:border-neutral-900 text-neutral-900 font-mulish text-xs uppercase tracking-[0.14em] inline-flex items-center justify-center transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </section>
  );
}

function OrderSuccessSkeleton() {
  return (
    <section className="relative z-20 w-full flex-1 bg-[#F6F4EF] py-14 sm:py-20 px-4 sm:px-6 lg:px-12">
      <div className="max-w-[740px] mx-auto bg-white border border-neutral-200 p-8 sm:p-10 animate-pulse space-y-6">
        <div className="h-12 w-12 rounded-full bg-neutral-200 mx-auto" />
        <div className="h-8 w-64 bg-neutral-200 mx-auto" />
        <div className="h-24 w-full bg-neutral-100" />
      </div>
    </section>
  );
}

export default function OrderSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  return (
    <div className="min-h-screen bg-[#131313] text-[#f5f5f5] flex flex-col selection:bg-amber-900/40 selection:text-amber-100">
      <Navbar />

      <main className="flex-1 flex flex-col">
        <Suspense fallback={<OrderSuccessSkeleton />}>
          <OrderSuccessContent searchParams={searchParams} />
        </Suspense>
        <FooterSection showTestimonials={false} showSeal={false} />
      </main>

      <FloatingActionButtons />
    </div>
  );
}
