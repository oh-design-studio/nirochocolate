"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useCart } from "@/components/providers/cart-provider";
import {
  GIFT_CARD_DELIVERY_TIMES,
  GIFT_CARD_MAX_RUPEES,
  GIFT_CARD_MIN_RUPEES,
  GIFT_CARD_PRESET_RUPEES,
} from "@/lib/pricing";

const PRESET_AMOUNTS = GIFT_CARD_PRESET_RUPEES;
const DELIVERY_TIMES = GIFT_CARD_DELIVERY_TIMES;

type RecipientMode = "someone-else" | "myself";

function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

/** Digital gift card product configurator and purchase form. */
export function GiftCardSection() {
  const { addItem } = useCart();
  const [selectedPreset, setSelectedPreset] = useState<number | "other">(500);
  const [customAmount, setCustomAmount] = useState("1500");
  const [quantity, setQuantity] = useState(1);
  const [isExpanded, setIsExpanded] = useState(false);
  const [recipientMode, setRecipientMode] =
    useState<RecipientMode>("someone-else");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryTime, setDeliveryTime] = useState<
    (typeof GIFT_CARD_DELIVERY_TIMES)[number]
  >("Now");
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    setDeliveryDate(`${yyyy}-${mm}-${dd}`);
  }, []);

  const parsedCustom = Number(customAmount);
  const activeAmount =
    selectedPreset === "other"
      ? Number.isFinite(parsedCustom) && parsedCustom > 0
        ? Math.round(parsedCustom)
        : 0
      : selectedPreset;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setNotice(null);

    if (
      activeAmount < GIFT_CARD_MIN_RUPEES ||
      activeAmount > GIFT_CARD_MAX_RUPEES
    ) {
      setNotice({
        type: "error",
        text: `Please enter a gift card amount between ${formatInr(GIFT_CARD_MIN_RUPEES)} and ${formatInr(GIFT_CARD_MAX_RUPEES)}.`,
      });
      return;
    }

    if (
      recipientMode === "someone-else" &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail.trim())
    ) {
      setNotice({
        type: "error",
        text: "Please enter a valid recipient email address.",
      });
      return;
    }

    const target =
      recipientMode === "someone-else"
        ? `For ${recipientName.trim() || recipientEmail.trim()}`
        : "For yourself";

    addItem({
      id: `gift-card-${activeAmount}-${recipientMode}-${recipientEmail.trim() || "self"}`,
      title: `The Jenwey Gift Card (${formatInr(activeAmount)})`,
      pricePaise: activeAmount * 100,
      priceFormatted: formatInr(activeAmount),
      quantity,
      image: "/images/tea-box.webp",
      href: "/gift-card",
      subtitle: target,
      checkoutInput: {
        itemType: "gift_card",
        amountRupees: activeAmount,
        quantity,
        recipientMode,
        recipientEmail: recipientEmail.trim(),
        recipientName: recipientName.trim(),
        deliveryDate,
        deliveryTime,
        message: message.trim(),
      },
    });
    setNotice(null);
  };

  return (
    <section className="relative z-20 w-full flex-1 bg-white text-neutral-900 pt-10 sm:pt-14 pb-24 sm:pb-32 px-4 sm:px-6 lg:px-12 xl:px-16">
      <div className="w-full max-w-[1280px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 xl:gap-20 items-start">
          {/* Left Column: Gift Card Image */}
          <div className="lg:col-span-6 lg:sticky lg:top-[112px]">
            <div className="relative w-full aspect-[4/3] bg-white border border-neutral-200/80 flex items-center justify-center p-6 sm:p-10">
              <div className="relative w-full h-full max-w-[360px] max-h-[300px]">
                <Image
                  src="/images/tea-box.webp"
                  alt="Jenwey Gift Card presentation box"
                  fill
                  loading="eager"
                  sizes="(min-width: 1024px) 480px, 90vw"
                  className="object-contain object-center"
                />
              </div>
            </div>
          </div>

          {/* Right Column: Title, Amount, Recipient & Message Form */}
          <div className="lg:col-span-6 flex flex-col items-start">
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-normal text-neutral-900 leading-tight mb-2">
              The Jenwey Gift Card
            </h1>

            <p className="font-mulish text-base sm:text-lg font-normal text-neutral-800 mb-5">
              {activeAmount > 0 ? formatInr(activeAmount) : "₹0"}
            </p>

            {/* Description with Read more toggle */}
            <div className="font-serif text-lg sm:text-[21px] text-neutral-900 leading-[1.45] mb-6">
              <p>
                {isExpanded ? (
                  <>
                    A gift of the house, chosen by them. Sent by email with your
                    personal message, and welcome on every blend, every curated
                    box, and every seasonal release across our atelier.{" "}
                  </>
                ) : (
                  <>
                    A gift of the house, chosen by them. Sent by email with your
                    personal message, and welcome on every blend, every ...{" "}
                  </>
                )}
              </p>
              <button
                type="button"
                onClick={() => setIsExpanded((prev) => !prev)}
                className="font-serif text-lg sm:text-[20px] underline underline-offset-4 text-neutral-900 hover:text-neutral-600 transition-colors mt-1 cursor-pointer"
              >
                {isExpanded ? "Show less" : "Read more"}
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="w-full flex flex-col gap-5"
              noValidate
            >
              {/* Amount Selector */}
              <div>
                <span className="block font-mulish text-xs text-neutral-800 mb-2">
                  Amount
                </span>
                <div className="flex flex-wrap gap-2">
                  {PRESET_AMOUNTS.map((amount) => {
                    const isSelected = selectedPreset === amount;
                    return (
                      <button
                        key={amount}
                        type="button"
                        onClick={() => {
                          setSelectedPreset(amount);
                          setNotice(null);
                        }}
                        className={`px-3 py-2 border font-mulish text-xs transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-[#e6e6e6] border-neutral-800 text-neutral-900 font-medium"
                            : "bg-white border-neutral-300 text-neutral-800 hover:border-neutral-600"
                        }`}
                      >
                        {formatInr(amount)}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPreset("other");
                      setNotice(null);
                    }}
                    className={`px-3 py-2 border font-mulish text-xs transition-colors cursor-pointer ${
                      selectedPreset === "other"
                        ? "bg-[#e6e6e6] border-neutral-800 text-neutral-900 font-medium"
                        : "bg-white border-neutral-300 text-neutral-800 hover:border-neutral-600"
                    }`}
                  >
                    Other amount
                  </button>
                </div>

                {selectedPreset === "other" && (
                  <div className="mt-3">
                    <label
                      htmlFor="custom-gift-amount"
                      className="block font-mulish text-xs text-neutral-700 mb-1.5"
                    >
                      Custom amount (₹)
                    </label>
                    <input
                      id="custom-gift-amount"
                      type="number"
                      min={GIFT_CARD_MIN_RUPEES}
                      max={GIFT_CARD_MAX_RUPEES}
                      step={50}
                      value={customAmount}
                      onChange={(e) => setCustomAmount(e.target.value)}
                      placeholder={`Enter amount (min ${formatInr(GIFT_CARD_MIN_RUPEES)})`}
                      className="w-full sm:w-56 h-10 border border-neutral-300 px-3 font-mulish text-sm text-neutral-900 outline-none focus:border-neutral-900 transition-colors"
                    />
                  </div>
                )}
              </div>

              {/* Quantity Selector */}
              <div>
                <span className="block font-mulish text-xs text-neutral-800 mb-2">
                  Quantity
                </span>
                <div className="inline-flex items-center border border-neutral-300 h-10 w-28">
                  <button
                    type="button"
                    onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                    aria-label="Decrease quantity"
                    className="w-9 h-full flex items-center justify-center text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer"
                  >
                    &minus;
                  </button>
                  <span className="flex-1 text-center font-mulish text-sm text-neutral-900 select-none">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((prev) => Math.min(20, prev + 1))
                    }
                    aria-label="Increase quantity"
                    className="w-9 h-full flex items-center justify-center text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Who is the gift card for? */}
              <div>
                <span className="block font-mulish text-xs text-neutral-800 mb-2">
                  Who is the gift card for?
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setRecipientMode("someone-else");
                      setNotice(null);
                    }}
                    className={`h-10 border font-mulish text-xs transition-colors cursor-pointer ${
                      recipientMode === "someone-else"
                        ? "bg-[#e6e6e6] border-neutral-800 text-neutral-900 font-medium"
                        : "bg-white border-neutral-300 text-neutral-800 hover:border-neutral-600"
                    }`}
                  >
                    For someone else
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRecipientMode("myself");
                      setNotice(null);
                    }}
                    className={`h-10 border font-mulish text-xs transition-colors cursor-pointer ${
                      recipientMode === "myself"
                        ? "bg-[#e6e6e6] border-neutral-800 text-neutral-900 font-medium"
                        : "bg-white border-neutral-300 text-neutral-800 hover:border-neutral-600"
                    }`}
                  >
                    For myself
                  </button>
                </div>
              </div>

              {recipientMode === "someone-else" ? (
                <>
                  {/* Recipient Email */}
                  <div>
                    <label
                      htmlFor="gift-recipient-email"
                      className="block font-mulish text-xs text-neutral-800 mb-1.5"
                    >
                      Recipient email *
                    </label>
                    <input
                      id="gift-recipient-email"
                      type="email"
                      required
                      value={recipientEmail}
                      onChange={(e) => setRecipientEmail(e.target.value)}
                      className="w-full h-10 border border-neutral-300 px-3 font-mulish text-sm text-neutral-900 outline-none focus:border-neutral-900 transition-colors"
                    />
                  </div>

                  {/* Recipient Name */}
                  <div>
                    <label
                      htmlFor="gift-recipient-name"
                      className="block font-mulish text-xs text-neutral-800 mb-1.5"
                    >
                      Recipient name
                    </label>
                    <input
                      id="gift-recipient-name"
                      type="text"
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      className="w-full h-10 border border-neutral-300 px-3 font-mulish text-sm text-neutral-900 outline-none focus:border-neutral-900 transition-colors"
                    />
                  </div>

                  {/* Delivery Date & Delivery Time */}
                  <div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="gift-delivery-date"
                          className="block font-mulish text-xs text-neutral-800 mb-1.5"
                        >
                          Delivery date
                        </label>
                        <input
                          id="gift-delivery-date"
                          type="date"
                          value={deliveryDate}
                          onChange={(e) => setDeliveryDate(e.target.value)}
                          className="w-full h-10 border border-neutral-300 px-3 font-mulish text-sm text-neutral-900 outline-none focus:border-neutral-900 transition-colors bg-white"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="gift-delivery-time"
                          className="block font-mulish text-xs text-neutral-800 mb-1.5"
                        >
                          Delivery time
                        </label>
                        <div className="relative">
                          <select
                            id="gift-delivery-time"
                            value={deliveryTime}
                            onChange={(e) =>
                              setDeliveryTime(
                                e.target
                                  .value as (typeof GIFT_CARD_DELIVERY_TIMES)[number]
                              )
                            }
                            className="w-full h-10 border border-neutral-300 pl-3 pr-8 font-mulish text-sm text-neutral-900 outline-none focus:border-neutral-900 transition-colors bg-white appearance-none cursor-pointer"
                          >
                            {DELIVERY_TIMES.map((time) => (
                              <option key={time} value={time}>
                                {time}
                              </option>
                            ))}
                          </select>
                          <svg
                            className="w-4 h-4 text-neutral-600 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M6 9l6 6 6-6" />
                          </svg>
                        </div>
                      </div>
                    </div>
                    <p className="font-mulish text-xs text-neutral-700 mt-1.5">
                      Gift card never expires.
                    </p>
                  </div>

                  {/* Personal Message */}
                  <div>
                    <label
                      htmlFor="gift-message"
                      className="block font-mulish text-xs text-neutral-800 mb-1.5"
                    >
                      Message
                    </label>
                    <textarea
                      id="gift-message"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full border border-neutral-300 p-3 font-mulish text-sm text-neutral-900 outline-none focus:border-neutral-900 transition-colors resize-y"
                    />
                  </div>
                </>
              ) : (
                <p className="font-mulish text-xs text-neutral-600 bg-neutral-50 border border-neutral-200 px-3.5 py-2.5">
                  Your digital gift card code will be delivered to your email
                  upon checkout. Gift card never expires.
                </p>
              )}

              {/* Buy Now Button */}
              <button
                type="submit"
                className="w-full bg-[#181818] hover:bg-black text-white text-xs sm:text-[13px] tracking-[0.06em] font-medium h-11 transition-colors cursor-pointer mt-1"
              >
                Buy Now
              </button>

              {notice && (
                <p
                  className={`font-mulish text-xs px-3.5 py-2.5 border ${
                    notice.type === "error"
                      ? "text-red-800 bg-red-50 border-red-200"
                      : "text-emerald-800 bg-emerald-50 border-emerald-200"
                  }`}
                >
                  {notice.text}
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
