"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Download,
  RotateCcw,
  Search,
  X,
  XCircle,
} from "lucide-react";
import {
  formatPaiseToInr,
  useCart,
} from "@/components/providers/cart-provider";
import { useToast } from "@/components/providers/toast-provider";
import { getProductBySlug } from "@/data/shop-products";
import type { OrderStatus, OrderWithItems } from "@/types/database";

const STATUS_STYLES: Record<OrderStatus, string> = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  paid: "bg-emerald-50 text-emerald-800 border-emerald-200",
  failed: "bg-red-50 text-red-800 border-red-200",
  cancelled: "bg-neutral-100 text-neutral-700 border-neutral-300",
  refunded: "bg-sky-50 text-sky-800 border-sky-200",
};

const FILTER_OPTIONS: { value: "all" | OrderStatus; label: string }[] = [
  { value: "all", label: "All Orders" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
];

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function getOrderItemCount(order: OrderWithItems): number {
  return order.order_items.reduce((sum, item) => sum + item.quantity, 0);
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function openPrintableInvoice(order: OrderWithItems) {
  const placedDate = `${formatDate(order.created_at)} · ${formatTime(order.created_at)}`;
  const addr = order.shipping_address;
  const isDigital = addr.line1 === "Digital Delivery";

  const rowsHtml = order.order_items
    .map(
      (item) => `
      <tr>
        <td style="padding:10px 0;border-bottom:1px solid #e5e5e5;">
          <div style="font-weight:600;color:#181818;">${escapeHtml(item.title)}</div>
          ${item.subtitle ? `<div style="font-size:12px;color:#666;">${escapeHtml(item.subtitle)}</div>` : ""}
        </td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e5e5;text-align:center;">${item.quantity}</td>
        <td style="padding:10px 0;border-bottom:1px solid #e5e5e5;text-align:right;white-space:nowrap;">${escapeHtml(formatPaiseToInr(item.line_total_paise))}</td>
      </tr>`
    )
    .join("");

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Invoice ${escapeHtml(order.order_number)} | Niro Chocolate</title>
</head>
<body style="font-family:Georgia,serif;color:#181818;max-width:720px;margin:40px auto;padding:0 24px;">
  <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #181818;padding-bottom:16px;margin-bottom:24px;">
    <div>
      <h1 style="margin:0;font-size:26px;font-weight:400;">Niro Chocolate</h1>
      <p style="margin:4px 0 0;font-family:system-ui,sans-serif;font-size:12px;color:#666;">Order Invoice / Summary</p>
    </div>
    <div style="text-align:right;font-family:system-ui,sans-serif;font-size:12px;color:#444;">
      <div style="font-weight:700;color:#181818;">#${escapeHtml(order.order_number)}</div>
      <div>${escapeHtml(placedDate)}</div>
      <div style="margin-top:4px;text-transform:uppercase;letter-spacing:0.08em;font-weight:600;">Status: ${escapeHtml(order.status)}</div>
    </div>
  </div>
  <div style="display:flex;justify-content:space-between;gap:24px;font-family:system-ui,sans-serif;font-size:13px;margin-bottom:28px;">
    <div>
      <div style="font-size:10px;text-transform:uppercase;letter-spacing:0.12em;color:#777;margin-bottom:6px;">Customer</div>
      <div style="font-weight:600;">${escapeHtml(order.customer_name)}</div>
      <div>${escapeHtml(order.customer_email)}</div>
      <div>${escapeHtml(order.customer_phone)}</div>
    </div>
    <div style="text-align:right;">
      <div style="font-size:10px;text-transform:uppercase;letter-spacing:0.12em;color:#777;margin-bottom:6px;">Shipping Address</div>
      ${
        isDigital
          ? "<div>Digital Delivery</div>"
          : `<div style="font-weight:600;">${escapeHtml(addr.recipient_name)}</div>
             <div>${escapeHtml(addr.line1)}${addr.line2 ? `, ${escapeHtml(addr.line2)}` : ""}</div>
             <div>${escapeHtml(addr.city)}, ${escapeHtml(addr.state)} ${escapeHtml(addr.postal_code)}</div>
             <div>${escapeHtml(addr.country)}</div>`
      }
    </div>
  </div>
  <table style="width:100%;border-collapse:collapse;font-family:system-ui,sans-serif;font-size:13px;margin-bottom:24px;">
    <thead>
      <tr style="text-align:left;font-size:10px;text-transform:uppercase;letter-spacing:0.12em;color:#666;">
        <th style="padding-bottom:8px;border-bottom:1px solid #181818;">Item</th>
        <th style="padding:0 12px 8px;border-bottom:1px solid #181818;text-align:center;">Qty</th>
        <th style="padding-bottom:8px;border-bottom:1px solid #181818;text-align:right;">Amount</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <div style="margin-left:auto;max-width:260px;font-family:system-ui,sans-serif;font-size:13px;line-height:1.8;">
    <div style="display:flex;justify-content:space-between;"><span>Subtotal</span><span>${escapeHtml(formatPaiseToInr(order.subtotal_paise))}</span></div>
    <div style="display:flex;justify-content:space-between;"><span>Shipping</span><span>${order.shipping_paise === 0 ? "Free" : escapeHtml(formatPaiseToInr(order.shipping_paise))}</span></div>
    <div style="display:flex;justify-content:space-between;"><span>GST / Taxes</span><span>Included</span></div>
    <div style="display:flex;justify-content:space-between;border-top:1px solid #181818;margin-top:8px;padding-top:8px;font-weight:700;font-size:15px;">
      <span>Total</span><span>${escapeHtml(formatPaiseToInr(order.total_paise))}</span>
    </div>
  </div>
  ${order.razorpay_payment_id ? `<p style="margin-top:28px;font-family:system-ui,sans-serif;font-size:11px;color:#666;">Payment Reference: ${escapeHtml(order.razorpay_payment_id)}</p>` : ""}
</body>
</html>`;

  const printWindow = window.open("", "_blank", "width=820,height=900");
  if (!printWindow) return false;
  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
  return true;
}

interface AccountOrderHistoryProps {
  orders: OrderWithItems[];
}

/** Master-detail Order History tab with search, status filtering, reorder, and invoice print. */
export function AccountOrderHistory({ orders }: AccountOrderHistoryProps) {
  const { addItem } = useCart();
  const toast = useToast();

  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(
    orders[0]?.id ?? null
  );

  const filteredOrders = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== "all" && order.status !== statusFilter) {
        return false;
      }
      if (!query) return true;
      if (order.order_number.toLowerCase().includes(query)) return true;
      return order.order_items.some((item) =>
        item.title.toLowerCase().includes(query)
      );
    });
  }, [orders, statusFilter, searchQuery]);

  const selectedOrder =
    filteredOrders.find((o) => o.id === selectedOrderId) ??
    filteredOrders[0] ??
    null;

  const handleReorder = (order: OrderWithItems) => {
    let addedCount = 0;
    for (const item of order.order_items) {
      if (item.item_type === "product") {
        const catalogProduct = getProductBySlug(item.product_slug);
        if (!catalogProduct) continue;
        addItem({
          id: catalogProduct.id,
          title: catalogProduct.title,
          pricePaise: catalogProduct.pricePaise,
          priceFormatted: catalogProduct.priceFormatted,
          quantity: item.quantity,
          image: catalogProduct.images[0]?.src ?? "",
          href: `/shop/${catalogProduct.slug}`,
          subtitle: catalogProduct.weight,
          checkoutInput: {
            itemType: "product",
            slug: catalogProduct.slug,
            quantity: item.quantity,
          },
        });
        addedCount += 1;
      }
    }

    if (addedCount > 0) {
      toast.success(
        `Added ${addedCount === 1 ? "item" : `${addedCount} items`} from #${order.order_number} to your cart.`
      );
    } else {
      toast.info(
        "These items can be added again from the Gift Card or Tea of the Month pages."
      );
    }
  };

  const handleDownloadInvoice = (order: OrderWithItems) => {
    const opened = openPrintableInvoice(order);
    if (!opened) {
      toast.error("Please allow pop-ups in your browser to download the invoice.");
    }
  };

  if (orders.length === 0) {
    return (
      <div className="bg-white border border-neutral-200 p-8 sm:p-10 max-w-[640px] space-y-4">
        <h2 className="font-serif text-2xl text-neutral-900">Order History</h2>
        <p className="font-mulish text-sm text-neutral-600 leading-relaxed">
          You haven&rsquo;t placed any orders yet. Explore our handcrafted
          collection to begin.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            href="/shop"
            className="px-5 h-10 bg-[#181818] hover:bg-black text-white font-mulish text-xs uppercase tracking-[0.14em] inline-flex items-center justify-center transition-colors"
          >
            Shop Collection
          </Link>
          <Link
            href="/tea-of-the-month"
            className="px-5 h-10 border border-neutral-300 hover:border-neutral-900 text-neutral-900 font-mulish text-xs uppercase tracking-[0.14em] inline-flex items-center justify-center transition-colors"
          >
            Tea of the Month
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
      {/* Left Column: Search, Filter & Order List */}
      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-serif text-xl sm:text-[22px] text-neutral-900">
            Orders ({filteredOrders.length})
          </h2>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setIsSearchOpen((prev) => {
                  if (prev) setSearchQuery("");
                  return !prev;
                });
              }}
              aria-label={isSearchOpen ? "Close order search" : "Search orders"}
              aria-expanded={isSearchOpen}
              className="w-8 h-8 rounded-md border border-neutral-300 bg-white hover:border-neutral-900 text-neutral-700 hover:text-neutral-950 inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              {isSearchOpen ? (
                <X className="w-3.5 h-3.5" strokeWidth={1.8} />
              ) : (
                <Search className="w-3.5 h-3.5" strokeWidth={1.8} />
              )}
            </button>

            <select
              aria-label="Filter orders by status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "all" | OrderStatus)
              }
              className="h-8 rounded-md border border-neutral-300 bg-white px-2.5 font-mulish text-xs text-neutral-800 outline-none focus:border-neutral-900 cursor-pointer"
            >
              {FILTER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isSearchOpen && (
          <div className="relative">
            <Search
              className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2"
              strokeWidth={1.8}
            />
            <input
              type="search"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by order # or item name..."
              className="w-full h-9 rounded-md border border-neutral-300 focus:border-neutral-900 bg-white pl-9 pr-3 font-mulish text-xs text-neutral-900 outline-none transition-colors"
            />
          </div>
        )}

        {filteredOrders.length === 0 ? (
          <div className="bg-white border border-neutral-200 p-6 text-center space-y-2">
            <p className="font-mulish text-xs text-neutral-600">
              No orders match your current filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setStatusFilter("all");
                setSearchQuery("");
              }}
              className="font-mulish text-xs underline underline-offset-2 text-neutral-900 hover:text-neutral-600 cursor-pointer"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div
            data-lenis-prevent
            className="space-y-3 lg:max-h-[680px] lg:overflow-y-auto overscroll-contain lg:pr-1"
          >
            {filteredOrders.map((order) => {
              const isSelected = selectedOrder?.id === order.id;
              const itemCount = getOrderItemCount(order);

              return (
                <button
                  key={order.id}
                  type="button"
                  onClick={() => setSelectedOrderId(order.id)}
                  className={`w-full text-left rounded-lg border p-4 transition-all cursor-pointer ${
                    isSelected
                      ? "bg-white border-neutral-900 shadow-sm"
                      : "bg-white/85 border-neutral-200 hover:border-neutral-400"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-mulish text-sm font-semibold text-neutral-900 truncate">
                      #{order.order_number}
                    </p>
                    <span
                      className={`shrink-0 font-mulish text-[9.5px] uppercase tracking-[0.12em] font-semibold px-2 py-0.5 rounded border ${STATUS_STYLES[order.status]}`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <p className="font-mulish text-xs text-neutral-500 mt-1">
                    {formatDate(order.created_at)}
                  </p>

                  <div className="mt-3 flex items-center justify-between gap-2 font-mulish text-xs text-neutral-700">
                    <span>
                      {itemCount} {itemCount === 1 ? "item" : "items"} &middot;{" "}
                      <strong className="font-semibold text-neutral-900">
                        {formatPaiseToInr(order.total_paise)}
                      </strong>
                    </span>
                    {isSelected && (
                      <ArrowRight
                        className="w-3.5 h-3.5 text-neutral-900 shrink-0"
                        strokeWidth={1.9}
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Right Column: Sticky Order Details Panel */}
      <div className="lg:col-span-7 lg:sticky lg:top-[108px]">
        {selectedOrder ? (
          <div className="bg-white border border-neutral-200 rounded-lg p-6 sm:p-7 space-y-6">
            {/* Panel Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-neutral-200">
              <h2 className="font-serif text-xl sm:text-[22px] text-neutral-900">
                Order Details
              </h2>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDownloadInvoice(selectedOrder)}
                  className="h-8 px-3 rounded-md border border-neutral-300 hover:border-neutral-900 bg-white text-neutral-800 hover:text-neutral-950 font-mulish text-[11px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Download Invoice</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleReorder(selectedOrder)}
                  className="h-8 px-3 rounded-md border border-neutral-300 hover:border-neutral-900 bg-white text-neutral-800 hover:text-neutral-950 font-mulish text-[11px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Reorder</span>
                </button>
              </div>
            </div>

            {/* Order ID, Timestamp, Status & Total */}
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-mulish text-base font-semibold text-neutral-900">
                  Order #{selectedOrder.order_number}
                </p>
                <p className="font-mulish text-xs text-neutral-500 mt-1">
                  Placed on {formatDate(selectedOrder.created_at)} &middot;{" "}
                  {formatTime(selectedOrder.created_at)}
                </p>
              </div>

              <div className="text-left sm:text-right space-y-1.5">
                <span
                  className={`inline-block font-mulish text-[10px] uppercase tracking-[0.12em] font-semibold px-2.5 py-0.5 rounded border ${STATUS_STYLES[selectedOrder.status]}`}
                >
                  {selectedOrder.status}
                </span>
                <p className="font-mulish text-lg font-semibold text-neutral-900">
                  {formatPaiseToInr(selectedOrder.total_paise)}
                </p>
              </div>
            </div>

            {/* Items Purchased */}
            <div className="space-y-3 pt-2 border-t border-neutral-100">
              <p className="font-mulish text-[10px] uppercase tracking-[0.14em] text-neutral-500 font-semibold">
                Items Purchased
              </p>

              <ul className="divide-y divide-neutral-100">
                {selectedOrder.order_items.map((item) => (
                  <li
                    key={item.id}
                    className="py-2.5 first:pt-0 flex items-start justify-between gap-4 font-mulish text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-neutral-900">
                        {item.quantity} &times; {item.title}
                        {item.subtitle ? (
                          <span className="font-normal text-neutral-500">
                            {" "}
                            ({item.subtitle})
                          </span>
                        ) : null}
                      </p>
                    </div>
                    <span className="font-medium text-neutral-900 whitespace-nowrap">
                      {formatPaiseToInr(item.line_total_paise)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Amount Breakdown */}
            <div className="rounded-lg bg-[#FAF9F6] border border-neutral-200 p-4 sm:p-5 space-y-2.5 font-mulish text-xs sm:text-[13px] text-neutral-700">
              <div className="flex items-center justify-between">
                <span>Subtotal</span>
                <span className="text-neutral-900">
                  {formatPaiseToInr(selectedOrder.subtotal_paise)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Shipping</span>
                <span className="text-neutral-900">
                  {selectedOrder.shipping_paise === 0
                    ? "Free"
                    : formatPaiseToInr(selectedOrder.shipping_paise)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>GST / Taxes</span>
                <span className="text-neutral-900">Included</span>
              </div>
              <div className="pt-2.5 border-t border-neutral-200 flex items-center justify-between text-sm font-semibold text-neutral-900">
                <span>Total Amount</span>
                <span>{formatPaiseToInr(selectedOrder.total_paise)}</span>
              </div>
            </div>

            {/* Order Note (if present) */}
            {selectedOrder.order_note?.trim() && (
              <div className="space-y-1.5">
                <p className="font-mulish text-[10px] uppercase tracking-[0.14em] text-neutral-500 font-semibold">
                  Order Note
                </p>
                <p className="font-mulish text-xs sm:text-sm text-neutral-700 leading-relaxed bg-[#FAF9F6] border border-neutral-200 rounded-md px-3.5 py-2.5">
                  {selectedOrder.order_note}
                </p>
              </div>
            )}

            {/* Shipping Address */}
            <div className="space-y-1.5 pt-2 border-t border-neutral-100">
              <p className="font-mulish text-[10px] uppercase tracking-[0.14em] text-neutral-500 font-semibold">
                Shipping Address
              </p>
              {selectedOrder.shipping_address.line1 === "Digital Delivery" ? (
                <p className="font-mulish text-xs sm:text-sm text-neutral-700">
                  Digital Delivery &middot; {selectedOrder.customer_email}
                </p>
              ) : (
                <div className="font-mulish text-xs sm:text-sm text-neutral-700 leading-relaxed space-y-0.5">
                  <p className="font-semibold text-neutral-900">
                    {selectedOrder.shipping_address.recipient_name}
                  </p>
                  <p>
                    {selectedOrder.shipping_address.line1}
                    {selectedOrder.shipping_address.line2
                      ? `, ${selectedOrder.shipping_address.line2}`
                      : ""}
                  </p>
                  <p>
                    {selectedOrder.shipping_address.city},{" "}
                    {selectedOrder.shipping_address.state}{" "}
                    {selectedOrder.shipping_address.postal_code}
                  </p>
                  <p>{selectedOrder.shipping_address.country}</p>
                  <p className="text-neutral-500 text-xs pt-0.5">
                    Phone: {selectedOrder.shipping_address.phone}
                  </p>
                </div>
              )}
            </div>

            {/* Order Timeline */}
            <div className="pt-4 border-t border-neutral-100 space-y-3 font-mulish text-xs">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 w-4 h-4 rounded-full bg-neutral-900 text-white flex items-center justify-center shrink-0">
                  <Check className="w-2.5 h-2.5" strokeWidth={2.5} />
                </span>
                <p className="text-neutral-800">
                  Order Placed{" "}
                  <span className="text-neutral-500">
                    ({formatDate(selectedOrder.created_at)},{" "}
                    {formatTime(selectedOrder.created_at)})
                  </span>
                </p>
              </div>

              <div className="flex items-start gap-3">
                {selectedOrder.status === "paid" ? (
                  <>
                    <span className="mt-0.5 w-4 h-4 rounded-full bg-emerald-700 text-white flex items-center justify-center shrink-0">
                      <Check className="w-2.5 h-2.5" strokeWidth={2.5} />
                    </span>
                    <p className="text-neutral-800">
                      Payment Confirmed
                      {selectedOrder.paid_at ? (
                        <span className="text-neutral-500">
                          {" "}
                          ({formatDate(selectedOrder.paid_at)},{" "}
                          {formatTime(selectedOrder.paid_at)})
                        </span>
                      ) : null}
                      {" "}
                      &mdash; Preparing for dispatch
                    </p>
                  </>
                ) : selectedOrder.status === "failed" ? (
                  <>
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <p className="text-red-800">
                      Payment failed &mdash; no charge was captured.
                    </p>
                  </>
                ) : selectedOrder.status === "cancelled" ? (
                  <>
                    <XCircle className="w-4 h-4 text-neutral-500 shrink-0 mt-0.5" />
                    <p className="text-neutral-600">Order cancelled.</p>
                  </>
                ) : selectedOrder.status === "refunded" ? (
                  <>
                    <span className="mt-0.5 w-4 h-4 rounded-full bg-sky-700 text-white flex items-center justify-center shrink-0">
                      <Check className="w-2.5 h-2.5" strokeWidth={2.5} />
                    </span>
                    <p className="text-sky-900">
                      Payment refunded to original payment method.
                    </p>
                  </>
                ) : (
                  <>
                    <span className="mt-1 ml-0.5 w-3 h-3 rounded-full bg-neutral-400 shrink-0" />
                    <p className="text-neutral-600">
                      Order Received &mdash; Pending payment
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
