"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  formatPaiseToInr,
  useCart,
} from "@/components/providers/cart-provider";

const GALLERY_IMAGES = [
  {
    src: "/images/hero.webp",
    alt: "Jenwey Tea of the Month Club curated tea pouches and crystal presentation",
  },
  {
    src: "/images/tea-box.webp",
    alt: "Jenwey Tea of the Month seasonal gift box",
  },
];

const GIFT_LENGTH_OPTIONS = [
  { label: "One Month", months: 1, basePaise: 150000 },
  { label: "Three Months", months: 3, basePaise: 420000 },
  { label: "Six Months", months: 6, basePaise: 810000 },
  { label: "Twelve Months", months: 12, basePaise: 1560000 },
  { label: "The Tea Master's Year", months: 12, basePaise: 2100000 },
] as const;

const POUCH_OPTIONS = [
  { label: "One Pouch", multiplier: 1 },
  { label: "Two Pouches", multiplier: 2 },
] as const;

const FORMAT_OPTIONS = [
  "Biodegradable Silk Sachets",
  "Loose Leaf",
] as const;

const TASTE_OPTIONS = [
  "Classic",
  "Modern",
  "A Little of Both",
  "Let Them Choose",
] as const;

/** Interactive subscription configurator for Jenwey Tea of the Month Club. */
export function TeaOfTheMonthSection() {
  const { addItem } = useCart();
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [giftLength, setGiftLength] = useState("");
  const [pouches, setPouches] = useState("");
  const [format, setFormat] = useState("");
  const [taste, setTaste] = useState("");
  const [giftMessage, setGiftMessage] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [notice, setNotice] = useState<{
    type: "error" | "info";
    text: string;
  } | null>(null);

  const selectedLength = GIFT_LENGTH_OPTIONS.find(
    (opt) => opt.label === giftLength
  );
  const selectedPouch = POUCH_OPTIONS.find((opt) => opt.label === pouches);
  const unitPricePaise =
    (selectedLength?.basePaise ?? 150000) * (selectedPouch?.multiplier ?? 1);
  const unitPriceFormatted = formatPaiseToInr(unitPricePaise);

  const validateSelections = (): boolean => {
    if (!giftLength || !pouches || !format || !taste) {
      setNotice({
        type: "error",
        text: "Please select Length of the gift, Pouches Each Month, Format, and Their Taste.",
      });
      return false;
    }
    return true;
  };

  const handleAddToCart = () => {
    setNotice(null);
    if (!validateSelections()) return;

    addItem({
      id: `tea-of-the-month-${giftLength}-${pouches}-${format}-${taste}`,
      title: "Jenwey Tea of the Month Club",
      pricePaise: unitPricePaise,
      priceFormatted: unitPriceFormatted,
      quantity,
      image: GALLERY_IMAGES[0].src,
      href: "/tea-of-the-month",
      subtitle: `${giftLength} · ${pouches} · ${format} · ${taste}`,
      checkoutInput: {
        itemType: "subscription",
        giftLength,
        pouches,
        format: format as (typeof FORMAT_OPTIONS)[number],
        taste: taste as (typeof TASTE_OPTIONS)[number],
        quantity,
        giftMessage: giftMessage.trim(),
        recipientEmail: recipientEmail.trim(),
      },
    });
  };

  const handleBuyNow = () => {
    setNotice(null);
    if (!validateSelections()) return;

    addItem({
      id: `tea-of-the-month-${giftLength}-${pouches}-${format}-${taste}`,
      title: "Jenwey Tea of the Month Club",
      pricePaise: unitPricePaise,
      priceFormatted: unitPriceFormatted,
      quantity,
      image: GALLERY_IMAGES[0].src,
      href: "/tea-of-the-month",
      subtitle: `${giftLength} · ${pouches} · ${format} · ${taste}`,
      checkoutInput: {
        itemType: "subscription",
        giftLength,
        pouches,
        format: format as (typeof FORMAT_OPTIONS)[number],
        taste: taste as (typeof TASTE_OPTIONS)[number],
        quantity,
        giftMessage: giftMessage.trim(),
        recipientEmail: recipientEmail.trim(),
      },
    });
  };

  return (
    <section className="relative z-20 w-full flex-1 bg-white text-neutral-900 pt-10 sm:pt-14 pb-24 sm:pb-32 px-4 sm:px-6 lg:px-12 xl:px-16">
      <div className="w-full max-w-[1280px] mx-auto">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="font-mulish text-xs text-neutral-600 flex flex-wrap items-center gap-2 mb-8 sm:mb-10"
        >
          <Link href="/" className="hover:text-neutral-900 transition-colors">
            Home
          </Link>
          <span aria-hidden="true" className="text-neutral-400">
            &rsaquo;
          </span>
          <Link
            href="/shop"
            className="hover:text-neutral-900 transition-colors"
          >
            All Products
          </Link>
          <span aria-hidden="true" className="text-neutral-400">
            &rsaquo;
          </span>
          <span className="text-neutral-900">Jenwey Tea of the Month Club</span>
        </nav>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 xl:gap-16 items-start">
          {/* Left Column: Main Image + Thumbnails */}
          <div className="lg:col-span-6 lg:sticky lg:top-[112px]">
            <div className="relative w-full aspect-square bg-[#f7f7f7] overflow-hidden border border-neutral-100">
              <Image
                src={GALLERY_IMAGES[activeImageIndex].src}
                alt={GALLERY_IMAGES[activeImageIndex].alt}
                fill
                loading="eager"
                sizes="(min-width: 1024px) 580px, 100vw"
                className="object-cover object-center"
              />
            </div>

            <div className="flex items-center gap-2.5 mt-3">
              {GALLERY_IMAGES.map((img, index) => (
                <button
                  key={img.src}
                  type="button"
                  onClick={() => setActiveImageIndex(index)}
                  aria-label={`View image ${index + 1}`}
                  className={`relative w-12 h-12 bg-[#f7f7f7] overflow-hidden border transition-colors cursor-pointer ${
                    activeImageIndex === index
                      ? "border-neutral-900"
                      : "border-neutral-200 hover:border-neutral-400"
                  }`}
                >
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    sizes="48px"
                    className="object-cover object-center"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: Configuration Form & Editorial Details */}
          <div className="lg:col-span-6 flex flex-col items-start">
            <h1 className="font-serif text-2xl sm:text-3xl lg:text-[32px] font-normal text-neutral-900 leading-tight mb-2">
              Jenwey Tea of the Month Club
            </h1>

            <p className="font-mulish text-base sm:text-lg font-medium text-neutral-900 mb-6">
              {unitPriceFormatted}
            </p>

            {/* Configurator Fields */}
            <div className="w-full flex flex-col gap-4 mb-6">
              {/* Length of the gift */}
              <div>
                <label
                  htmlFor="totm-length"
                  className="block font-mulish text-xs text-neutral-800 mb-1.5"
                >
                  Length of the gift *
                </label>
                <div className="relative">
                  <select
                    id="totm-length"
                    value={giftLength}
                    onChange={(e) => {
                      setGiftLength(e.target.value);
                      setNotice(null);
                    }}
                    className="w-full h-10 border border-neutral-300 pl-3 pr-9 font-mulish text-xs sm:text-sm text-neutral-900 bg-white outline-none focus:border-neutral-900 transition-colors appearance-none cursor-pointer"
                  >
                    <option value="">Select</option>
                    {GIFT_LENGTH_OPTIONS.map((opt) => (
                      <option key={opt.label} value={opt.label}>
                        {opt.label} ({formatPaiseToInr(opt.basePaise)})
                      </option>
                    ))}
                  </select>
                  <svg
                    className="w-4 h-4 text-neutral-600 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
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

              {/* Pouches Each Month */}
              <div>
                <label
                  htmlFor="totm-pouches"
                  className="block font-mulish text-xs text-neutral-800 mb-1.5"
                >
                  Pouches Each Month *
                </label>
                <div className="relative">
                  <select
                    id="totm-pouches"
                    value={pouches}
                    onChange={(e) => {
                      setPouches(e.target.value);
                      setNotice(null);
                    }}
                    className="w-full h-10 border border-neutral-300 pl-3 pr-9 font-mulish text-xs sm:text-sm text-neutral-900 bg-white outline-none focus:border-neutral-900 transition-colors appearance-none cursor-pointer"
                  >
                    <option value="">Select</option>
                    {POUCH_OPTIONS.map((opt) => (
                      <option key={opt.label} value={opt.label}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <svg
                    className="w-4 h-4 text-neutral-600 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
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

              {/* Format */}
              <div>
                <label
                  htmlFor="totm-format"
                  className="block font-mulish text-xs text-neutral-800 mb-1.5"
                >
                  Format *
                </label>
                <div className="relative">
                  <select
                    id="totm-format"
                    value={format}
                    onChange={(e) => {
                      setFormat(e.target.value);
                      setNotice(null);
                    }}
                    className="w-full h-10 border border-neutral-300 pl-3 pr-9 font-mulish text-xs sm:text-sm text-neutral-900 bg-white outline-none focus:border-neutral-900 transition-colors appearance-none cursor-pointer"
                  >
                    <option value="">Select</option>
                    {FORMAT_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  <svg
                    className="w-4 h-4 text-neutral-600 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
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

              {/* Their Taste */}
              <div>
                <label
                  htmlFor="totm-taste"
                  className="block font-mulish text-xs text-neutral-800 mb-1.5"
                >
                  Their Taste *
                </label>
                <div className="relative">
                  <select
                    id="totm-taste"
                    value={taste}
                    onChange={(e) => {
                      setTaste(e.target.value);
                      setNotice(null);
                    }}
                    className="w-full h-10 border border-neutral-300 pl-3 pr-9 font-mulish text-xs sm:text-sm text-neutral-900 bg-white outline-none focus:border-neutral-900 transition-colors appearance-none cursor-pointer"
                  >
                    <option value="">Select</option>
                    {TASTE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  <svg
                    className="w-4 h-4 text-neutral-600 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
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

              {/* Message enclosed with first delivery */}
              <div>
                <label
                  htmlFor="totm-message"
                  className="block font-mulish text-xs text-neutral-800 mb-1.5"
                >
                  Your message, enclosed with their first delivery (optional)
                </label>
                <input
                  id="totm-message"
                  type="text"
                  maxLength={500}
                  value={giftMessage}
                  onChange={(e) => setGiftMessage(e.target.value)}
                  className="w-full h-10 border border-neutral-300 px-3 font-mulish text-sm text-neutral-900 outline-none focus:border-neutral-900 transition-colors"
                />
                <p className="font-mulish text-[11px] text-neutral-500 text-right mt-1">
                  {giftMessage.length}/500
                </p>
              </div>

              {/* Recipient email if Let Them Choose */}
              <div>
                <label
                  htmlFor="totm-email"
                  className="block font-mulish text-xs text-neutral-800 mb-1.5"
                >
                  Their email, if you chose Let Them Choose (optional)
                </label>
                <input
                  id="totm-email"
                  type="email"
                  maxLength={100}
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  className="w-full h-10 border border-neutral-300 px-3 font-mulish text-sm text-neutral-900 outline-none focus:border-neutral-900 transition-colors"
                />
                <p className="font-mulish text-[11px] text-neutral-500 text-right mt-1">
                  {recipientEmail.length}/100
                </p>
              </div>

              {/* Quantity */}
              <div>
                <span className="block font-mulish text-xs text-neutral-800 mb-1.5">
                  Quantity *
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
            </div>

            {/* Action Buttons */}
            <div className="w-full flex flex-col gap-3 mb-7">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="flex-1 bg-[#181818] hover:bg-black text-white uppercase tracking-[0.18em] text-xs font-medium h-11 transition-colors cursor-pointer"
                >
                  ADD TO CART
                </button>
                <button
                  type="button"
                  onClick={() => setIsWishlisted((prev) => !prev)}
                  aria-label={
                    isWishlisted ? "Remove from wishlist" : "Add to wishlist"
                  }
                  className="w-11 h-11 rounded-full border border-neutral-300 flex items-center justify-center text-neutral-700 hover:border-neutral-900 hover:text-neutral-900 transition-colors cursor-pointer shrink-0"
                >
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill={isWishlisted ? "currentColor" : "none"}
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                </button>
              </div>

              <button
                type="button"
                onClick={handleBuyNow}
                className="w-full bg-[#181818] hover:bg-black text-white text-xs tracking-[0.12em] font-medium h-11 transition-colors cursor-pointer"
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
            </div>

            {/* Editorial Product Description */}
            <div className="font-mulish text-[13px] sm:text-[13.5px] text-neutral-700 leading-[1.7] space-y-5">
              <div>
                <h2 className="font-semibold text-neutral-900 mb-1">
                  A new Jenwey blend, every month, chosen by the Tea Master.
                </h2>
                <p>
                  Each month a sealed Jenwey pouch arrives at the door: fifteen
                  biodegradable silk sachets or two ounces of loose leaf, the
                  blend of the season, and a Tea Master card with the perfect
                  steep, a pairing, and a signature cocktail with its zero-proof
                  twin.
                </p>
              </div>

              <div>
                <h2 className="font-semibold text-neutral-900 mb-1">
                  Choose the gift
                </h2>
                <p>One Month: a single, beautiful arrival.</p>
                <p>
                  Three, Six or Twelve Months: prepaid in full and delivered
                  every month. Never renewed, never billed again.
                </p>
                <p>
                  The Tea Master&rsquo;s Year: twelve months of tea, plus four
                  seasonal gifts of Jenwey teaware and accessories, one each
                  season.
                </p>
                <p>
                  Two Pouches doubles every delivery, for the household that
                  pours all day.
                </p>
              </div>

              <div>
                <h2 className="font-semibold text-neutral-900 mb-1">
                  For a client list, go bigger
                </h2>
                <p>
                  Twelve recipients or twelve hundred. The Gift of the House
                  sends Tea of the Month to every name on your list, your
                  message enclosed, on a single invoice.{" "}
                  <Link
                    href="/contact-us"
                    className="underline text-[#3b6a9a] hover:text-neutral-900 transition-colors"
                  >
                    Begin a corporate order.
                  </Link>
                </p>
              </div>

              <div>
                <h2 className="font-semibold text-neutral-900 mb-1">
                  Their taste
                </h2>
                <p>
                  Classic for timeless, elegant pours. Modern for the
                  house&rsquo;s most expressive dessert, fruit and floral
                  signatures. A Little of Both. Or Let Them Choose, and the
                  house will reach out to your guest for their taste.
                </p>
              </div>

              <div>
                <h2 className="font-semibold text-neutral-900 mb-1">Made for</h2>
                <p>The office: a gift the whole team opens every month.</p>
                <p>The teacher: one thank you that lasts the entire term.</p>
                <p>
                  Yourself: one of life&rsquo;s beautifully simple pleasures,
                  waiting at the door each month.
                </p>
              </div>

              <div>
                <h2 className="font-semibold text-neutral-900 mb-1">
                  Members of the house
                </h2>
                <p>
                  First access to every Jenwey drop, before anyone else. Your
                  delivery arrives even when a blend has sold out online. Your
                  message travels with the first delivery.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
