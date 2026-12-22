"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertCircle,
  Check,
  ChevronRight,
  Lock,
  Minus,
  Plus,
  X,
} from "lucide-react";
import {
  formatPaiseToInr,
  useCart,
  type CartItem,
} from "@/components/providers/cart-provider";
import type { CheckoutItemInput } from "@/lib/pricing";
import { loadRazorpayCheckoutScript } from "@/lib/razorpay-checkout";

function PaymentBadges() {
  return (
    <span className="inline-flex items-center -space-x-1.5" aria-hidden="true">
      <span className="h-5 min-w-[26px] px-1 rounded-full bg-white border border-neutral-200 flex items-center justify-center text-[7px] font-bold tracking-tight text-[#002970]">
        UPI
      </span>
      <span className="w-5 h-5 rounded-full bg-[#5f259f] border border-white/80 flex items-center justify-center text-[9px] font-bold text-white">
        पे
      </span>
      <span className="w-5 h-5 rounded-full bg-white border border-neutral-200 flex items-center justify-center text-[9px] font-bold text-[#4285F4]">
        G
      </span>
    </span>
  );
}

function toCheckoutInput(item: CartItem): CheckoutItemInput | null {
  if (item.checkoutInput) {
    return {
      ...item.checkoutInput,
      quantity: item.quantity,
    };
  }

  // Fallback for legacy product cart items saved before checkoutInput was added
  if (item.href.startsWith("/shop/")) {
    const slug = item.href.replace("/shop/", "").split("?")[0];
    if (slug) {
      return {
        itemType: "product",
        slug,
        quantity: item.quantity,
      };
    }
  }

  return null;
}

interface CheckoutErrorState {
  message: string;
  missing?: string[];
  code?: string;
}

/** Right-side slide-over cart & checkout drawer with Razorpay modal integration. */
export function CartDrawer() {
  const router = useRouter();
  const pathname = usePathname();
  const {
    items,
    totalCount,
    subtotalPaise,
    orderNote,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeItem,
    setOrderNote,
    clearCart,
  } = useCart();

  const [isProcessing, setIsProcessing] = useState(false);
  const [checkoutError, setCheckoutError] =
    useState<CheckoutErrorState | null>(null);
  const attemptRef = useRef<{ signature: string; key: string } | null>(null);

  const handleCloseCart = () => {
    if (isProcessing) return;
    setCheckoutError(null);
    closeCart();
  };

  useEffect(() => {
    if (!isCartOpen) {
      return;
    }

    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isProcessing) {
        setCheckoutError(null);
        closeCart();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.overflow = originalHtmlOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isCartOpen, isProcessing, closeCart]);

  if (!isCartOpen) return null;

  const returnToWithCart = `${pathname || "/"}?openCart=1`;

  const getIdempotencyKey = (signature: string): string => {
    if (attemptRef.current && attemptRef.current.signature === signature) {
      return attemptRef.current.key;
    }
    const nextKey =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? `chk_${crypto.randomUUID()}`
        : `chk_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
    attemptRef.current = { signature, key: nextKey };
    return nextKey;
  };

  const handleCheckoutClick = async () => {
    setCheckoutError(null);

    const payloadItems: CheckoutItemInput[] = [];
    for (const item of items) {
      const normalized = toCheckoutInput(item);
      if (!normalized) {
        setCheckoutError({
          message: `Please remove "${item.title}" and add it again to refresh its checkout details.`,
        });
        return;
      }
      payloadItems.push(normalized);
    }

    const requestSignature = JSON.stringify({
      items: payloadItems,
      orderNote,
      expectedTotalPaise: subtotalPaise,
    });
    const idempotencyKey = getIdempotencyKey(requestSignature);

    setIsProcessing(true);

    try {
      const createRes = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify({
          items: payloadItems,
          orderNote,
          expectedTotalPaise: subtotalPaise,
        }),
      });

      const createData = (await createRes.json()) as {
        error?: string;
        code?: string;
        missing?: string[];
        orderNumber?: string;
        razorpayOrderId?: string;
        amountPaise?: number;
        currency?: string;
        keyId?: string;
        prefill?: {
          name?: string;
          email?: string;
          contact?: string;
        };
      };

      if (createRes.status === 401 || createData.code === "AUTH_REQUIRED") {
        setIsProcessing(false);
        closeCart();
        router.push(`/login?next=${encodeURIComponent(returnToWithCart)}`);
        return;
      }

      if (!createRes.ok) {
        if (
          createData.code === "ORDER_ATTEMPT_CLOSED" ||
          createData.code === "IDEMPOTENCY_KEY_CONFLICT"
        ) {
          attemptRef.current = null;
        }
        setCheckoutError({
          message: createData.error ?? "Unable to start checkout right now.",
          code: createData.code,
          missing: createData.missing,
        });
        setIsProcessing(false);
        return;
      }

      if (
        !createData.keyId ||
        !createData.razorpayOrderId ||
        !createData.amountPaise ||
        !createData.currency ||
        !createData.orderNumber
      ) {
        setCheckoutError({
          message: "Incomplete payment response from server.",
        });
        setIsProcessing(false);
        return;
      }

      const scriptLoaded = await loadRazorpayCheckoutScript();
      if (!scriptLoaded || !window.Razorpay) {
        setCheckoutError({
          message:
            "Unable to load Razorpay Checkout. Check your connection and try again.",
        });
        setIsProcessing(false);
        return;
      }

      const orderNumber = createData.orderNumber;
      const rzp = new window.Razorpay({
        key: createData.keyId,
        amount: createData.amountPaise,
        currency: createData.currency,
        name: "Niro Chocolate",
        description: `Order ${orderNumber}`,
        order_id: createData.razorpayOrderId,
        prefill: createData.prefill,
        notes: {
          order_number: orderNumber,
        },
        theme: {
          color: "#181818",
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false);
            setCheckoutError({
              message:
                "Payment window closed before completion. Your cart is still saved.",
            });
          },
        },
        handler: async (response) => {
          try {
            const verifyRes = await fetch("/api/razorpay/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });
            const verifyData = (await verifyRes.json()) as {
              ok?: boolean;
              orderNumber?: string;
              error?: string;
            };

            if (!verifyRes.ok || !verifyData.ok) {
              setCheckoutError({
                message:
                  verifyData.error ??
                  "Payment verification failed. Please contact support with your payment ID.",
              });
              setIsProcessing(false);
              return;
            }

            attemptRef.current = null;
            clearCart();
            setIsProcessing(false);
            closeCart();
            router.push(
              `/order-success?order=${encodeURIComponent(verifyData.orderNumber ?? orderNumber)}`
            );
          } catch {
            setCheckoutError({
              message:
                "Network error while verifying payment. Please check My Account for your order status.",
            });
            setIsProcessing(false);
          }
        },
      });

      rzp.on("payment.failed", (failure) => {
        setIsProcessing(false);
        setCheckoutError({
          message:
            failure.error?.description ??
            "Payment failed. Please try another method or retry.",
        });
      });

      // Keep the drawer underneath cleanly while Razorpay's modal sits on top
      rzp.open();
    } catch {
      setCheckoutError({
        message: "Unable to connect to checkout. Please try again.",
      });
      setIsProcessing(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Your Cart"
      onClick={handleCloseCart}
      className="fixed inset-0 z-[110] bg-black/50 flex justify-end"
    >
      <aside
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-[420px] sm:max-w-[460px] h-full bg-white text-neutral-900 flex flex-col shadow-2xl"
      >
        {/* Header */}
        <div className="h-[84px] sm:h-[88px] shrink-0 bg-[#131313] text-white px-6 sm:px-7 flex items-center justify-between border-b border-white/10">
          <div className="flex items-baseline gap-2">
            <h2 className="font-serif text-[22px] sm:text-[24px] font-normal tracking-wide text-white leading-none">
              Your Cart
            </h2>
            <span className="font-mulish text-xs text-white/75">
              ({totalCount} {totalCount === 1 ? "item" : "items"})
            </span>
          </div>

          <button
            type="button"
            onClick={handleCloseCart}
            disabled={isProcessing}
            aria-label="Close cart"
            className="p-1.5 -mr-1.5 text-white/85 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Body */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center px-6 text-center gap-4">
            <p className="font-serif text-xl text-neutral-900">Cart is Empty</p>
            <p className="font-mulish text-xs sm:text-sm text-neutral-500 max-w-[260px] leading-relaxed">
              Add handcrafted chocolates, gift cards, or a subscription to begin
              your order.
            </p>
            <Link
              href="/shop"
              onClick={closeCart}
              className="mt-2 px-7 h-10 rounded-full bg-[#181818] hover:bg-black text-white font-mulish text-xs uppercase tracking-[0.14em] inline-flex items-center justify-center transition-colors"
            >
              Explore Shop
            </Link>
          </div>
        ) : (
          <>
            {/* 3-Node Checkout Progress Bar */}
            <div className="bg-[#F6F4EF] border-b border-neutral-200 px-6 sm:px-7 py-5">
              <div className="relative flex items-start justify-between">
                <div
                  aria-hidden="true"
                  className="absolute top-[13px] left-[28px] right-[28px] h-[7px] rounded-full border-[1.5px] border-neutral-900 bg-white overflow-hidden"
                >
                  <div className="h-full w-1/2 rounded-r-full bg-neutral-900" />
                </div>

                <div className="relative z-10 flex flex-col items-center gap-2 w-16">
                  <span className="w-[33px] h-[33px] rounded-full border-[1.5px] border-neutral-900 bg-neutral-900 text-white flex items-center justify-center">
                    <Check className="w-4 h-4" strokeWidth={2.25} />
                  </span>
                  <span className="font-mulish text-[9.5px] uppercase tracking-[0.09em] text-neutral-900 font-semibold text-center leading-tight">
                    In Cart
                  </span>
                </div>

                <div className="relative z-10 flex flex-col items-center gap-2 w-16 pt-[9px]">
                  <span className="w-[15px] h-[15px] rounded-full border-[1.5px] border-neutral-900 bg-neutral-900" />
                  <span className="font-mulish text-[9.5px] uppercase tracking-[0.09em] text-neutral-500 font-medium text-center leading-tight mt-[9px]">
                    Review
                  </span>
                </div>

                <div className="relative z-10 flex flex-col items-center gap-2 w-16">
                  <span className="w-[33px] h-[33px] rounded-full border-[1.5px] border-neutral-900 bg-white text-neutral-900 flex items-center justify-center">
                    <Lock className="w-3.5 h-3.5" strokeWidth={1.9} />
                  </span>
                  <span className="font-mulish text-[9.5px] uppercase tracking-[0.09em] text-neutral-900 font-semibold text-center leading-tight">
                    Payment
                    <span className="block text-[8px] font-normal text-neutral-500 mt-0.5">
                      Razorpay
                    </span>
                  </span>
                </div>
              </div>
            </div>

            {/* Scrollable Items + Order Note */}
            <div className="flex-1 overflow-y-auto px-6 sm:px-7 py-5 space-y-6">
              <div className="divide-y divide-neutral-200">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="py-4 first:pt-0 flex gap-4 items-start"
                  >
                    <Link
                      href={item.href}
                      onClick={closeCart}
                      className="relative w-[88px] h-[88px] sm:w-[96px] sm:h-[96px] shrink-0 rounded-lg bg-[#f7f7f7] border border-neutral-200 overflow-hidden"
                    >
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        sizes="96px"
                        className="object-cover object-center"
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <Link
                          href={item.href}
                          onClick={closeCart}
                          className="font-serif text-[16px] text-neutral-900 hover:text-neutral-600 transition-colors leading-snug"
                        >
                          {item.title}
                        </Link>
                        <span className="font-mulish text-xs sm:text-[13px] font-semibold text-neutral-900 whitespace-nowrap shrink-0 pt-0.5">
                          {formatPaiseToInr(item.pricePaise * item.quantity)}
                        </span>
                      </div>

                      {item.subtitle && (
                        <p className="font-mulish text-[11px] text-neutral-500 mt-1 truncate">
                          {item.subtitle}
                        </p>
                      )}

                      <div className="mt-3.5 flex flex-col items-start gap-2">
                        <div className="inline-flex items-center rounded-full border border-neutral-900 h-8 w-[104px] bg-white">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.id, item.quantity - 1)
                            }
                            aria-label={`Decrease quantity for ${item.title}`}
                            className="w-8 h-full flex items-center justify-center text-neutral-800 hover:bg-neutral-100 rounded-l-full transition-colors cursor-pointer"
                          >
                            <Minus className="w-3 h-3" strokeWidth={2} />
                          </button>
                          <span className="flex-1 text-center font-mulish text-xs font-medium text-neutral-900 select-none">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.id, item.quantity + 1)
                            }
                            aria-label={`Increase quantity for ${item.title}`}
                            className="w-8 h-full flex items-center justify-center text-neutral-800 hover:bg-neutral-100 rounded-r-full transition-colors cursor-pointer"
                          >
                            <Plus className="w-3 h-3" strokeWidth={2} />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="font-mulish text-[10px] uppercase tracking-[0.12em] text-neutral-600 hover:text-neutral-950 underline underline-offset-2 transition-colors cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Order Note */}
              <div className="pt-2">
                <label
                  htmlFor="cart-order-note"
                  className="block font-mulish text-[11px] uppercase tracking-[0.1em] font-semibold text-neutral-800 mb-2"
                >
                  Add a note to your order
                </label>
                <textarea
                  id="cart-order-note"
                  rows={2}
                  maxLength={500}
                  value={orderNote}
                  onChange={(e) => setOrderNote(e.target.value)}
                  placeholder="Gift message or delivery instructions..."
                  className="w-full rounded-xl border border-neutral-400 focus:border-neutral-900 px-3.5 py-2.5 font-mulish text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 outline-none resize-none transition-colors bg-white"
                />
              </div>
            </div>

            {/* Sticky Footer */}
            <div className="border-t border-neutral-200 px-6 sm:px-7 py-5 bg-white space-y-3">
              {checkoutError && (
                <div
                  role="alert"
                  className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 space-y-2.5 text-amber-950"
                >
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                    <div className="font-mulish text-xs leading-relaxed space-y-1">
                      <p className="font-medium">{checkoutError.message}</p>
                      {checkoutError.missing &&
                        checkoutError.missing.length > 0 && (
                          <p className="text-amber-800">
                            Missing: {checkoutError.missing.join(", ")}
                          </p>
                        )}
                    </div>
                  </div>

                  {checkoutError.code === "PROFILE_INCOMPLETE" && (
                    <Link
                      href={`/account?returnTo=${encodeURIComponent(returnToWithCart)}`}
                      onClick={closeCart}
                      className="w-full h-9 rounded-full bg-neutral-900 hover:bg-black text-white font-mulish text-[11px] uppercase tracking-[0.12em] font-medium flex items-center justify-center transition-colors"
                    >
                      Complete Delivery Details
                    </Link>
                  )}
                </div>
              )}

              <div className="flex items-baseline justify-between">
                <span className="font-mulish text-xs uppercase tracking-[0.12em] font-semibold text-neutral-900">
                  Subtotal
                </span>
                <span className="font-mulish text-base font-semibold text-neutral-900">
                  {formatPaiseToInr(subtotalPaise)}
                </span>
              </div>

              <p className="font-mulish text-[10px] uppercase tracking-[0.08em] text-neutral-500 text-right">
                Free shipping across India &middot; Taxes included
              </p>

              <button
                type="button"
                onClick={handleCheckoutClick}
                disabled={isProcessing}
                className="w-full h-12 rounded-full bg-[#181818] hover:bg-black disabled:opacity-70 text-white font-mulish text-xs uppercase tracking-[0.16em] font-semibold flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
              >
                <span>
                  {isProcessing ? "Opening Payment..." : "Checkout"}
                </span>
                {!isProcessing && (
                  <>
                    <PaymentBadges />
                    <ChevronRight className="w-4 h-4" strokeWidth={2} />
                  </>
                )}
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
