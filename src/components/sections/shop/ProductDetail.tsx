"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import type { ShopProduct } from "@/data/shop-products";
import { useCart } from "@/components/providers/cart-provider";

interface ProductDetailProps {
  product: ShopProduct;
}

type AccordionKey =
  | "storage"
  | "ingredients"
  | "nutrition"
  | "allergens";

export function ProductDetail({ product }: ProductDetailProps) {
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [openSection, setOpenSection] = useState<AccordionKey | null>(
    "storage"
  );
  const [cartNotice, setCartNotice] = useState<string | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const { addItem } = useCart();

  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLightboxIndex(null);
      } else if (event.key === "ArrowLeft" && product.images.length > 1) {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + product.images.length) % product.images.length
        );
      } else if (event.key === "ArrowRight" && product.images.length > 1) {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % product.images.length
        );
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightboxIndex, product.images.length]);

  const slideToIndex = (index: number) => {
    const container = sliderRef.current;
    if (!container || product.images.length === 0) return;

    const total = product.images.length;
    const targetIndex = ((index % total) + total) % total;
    const firstChild = container.children[0] as HTMLElement | undefined;
    const targetChild = container.children[targetIndex] as
      | HTMLElement
      | undefined;

    if (firstChild && targetChild) {
      container.scrollTo({
        left: targetChild.offsetLeft - firstChild.offsetLeft,
        behavior: "smooth",
      });
    }
    setActiveSlide(targetIndex);
  };

  const handleSliderScroll = () => {
    const container = sliderRef.current;
    if (!container || product.images.length === 0) return;

    const firstChild = container.children[0] as HTMLElement | undefined;
    if (!firstChild) return;

    const baseOffset = firstChild.offsetLeft;
    const scrollLeft = container.scrollLeft;
    let closestIndex = 0;
    let minDistance = Number.POSITIVE_INFINITY;

    for (let i = 0; i < container.children.length; i += 1) {
      const child = container.children[i] as HTMLElement;
      const distance = Math.abs(child.offsetLeft - baseOffset - scrollLeft);
      if (distance < minDistance) {
        minDistance = distance;
        closestIndex = i;
      }
    }

    if (closestIndex !== activeSlide) {
      setActiveSlide(closestIndex);
    }
  };

  const decrementQty = () => {
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const incrementQty = () => {
    setQuantity((prev) => Math.min(20, prev + 1));
  };

  const toggleSection = (key: AccordionKey) => {
    setOpenSection((prev) => (prev === key ? null : key));
  };

  const handleAddToCart = () => {
    addItem({
      id: product.id,
      title: product.title,
      pricePaise: product.pricePaise,
      priceFormatted: product.priceFormatted,
      quantity,
      image: product.images[0]?.src ?? "",
      href: `/shop/${product.slug}`,
      subtitle: product.weight,
      checkoutInput: {
        itemType: "product",
        slug: product.slug,
        quantity,
      },
    });
    setCartNotice(null);
  };

  const handleBuyNow = () => {
    addItem({
      id: product.id,
      title: product.title,
      pricePaise: product.pricePaise,
      priceFormatted: product.priceFormatted,
      quantity,
      image: product.images[0]?.src ?? "",
      href: `/shop/${product.slug}`,
      subtitle: product.weight,
      checkoutInput: {
        itemType: "product",
        slug: product.slug,
        quantity,
      },
    });
    setCartNotice(null);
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
          <span className="text-neutral-900">{product.title}</span>
        </nav>

        {/* Main 2-Column Product Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-10 lg:gap-12 xl:gap-16 items-start">
          {/* Left Column: Mobile Horizontal Slider / Desktop Stacked Images */}
          <div className="relative lg:col-span-6">
            <div
              ref={sliderRef}
              onScroll={handleSliderScroll}
              className="flex flex-row items-center lg:items-stretch lg:flex-col gap-3 sm:gap-4 lg:gap-5 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 overflow-x-auto lg:overflow-visible snap-x snap-mandatory lg:snap-none scroll-pl-4 sm:scroll-pl-6 lg:scroll-pl-0 scroll-smooth [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {product.images.map((image, index) => (
                <button
                  key={image.src}
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  aria-label={`View full size: ${image.alt}`}
                  className="relative block shrink-0 w-[76%] sm:w-[68%] lg:w-full snap-start aspect-[6/5] lg:aspect-auto bg-white border border-neutral-100 overflow-hidden rounded-[4px] lg:rounded-none p-0 text-left cursor-zoom-in"
                >
                  <Image
                    src={image.src}
                    alt={image.alt}
                    width={1200}
                    height={1200}
                    loading={index === 0 ? "eager" : undefined}
                    sizes="(min-width: 1024px) 580px, 76vw"
                    className={`w-full h-full lg:h-auto block ${
                      image.fit === "contain" ? "object-contain" : "object-cover"
                    }`}
                  />
                </button>
              ))}
            </div>

            {product.images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => slideToIndex(activeSlide - 1)}
                  aria-label="Previous product image"
                  className="lg:hidden absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/65 hover:bg-white/90 text-neutral-900 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M19 12H5" />
                    <path d="M11 18l-6-6 6-6" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => slideToIndex(activeSlide + 1)}
                  aria-label="Next product image"
                  className="lg:hidden absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/65 hover:bg-white/90 text-neutral-900 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14" />
                    <path d="M13 6l6 6-6 6" />
                  </svg>
                </button>
              </>
            )}
          </div>

          {/* Right Column: Product Info, Actions & Accordions */}
          <div className="lg:col-span-6 lg:sticky lg:top-[112px] flex flex-col items-start">
            <p className="font-mulish text-[11px] uppercase tracking-[0.14em] text-neutral-500 mb-2">
              SKU: {product.sku} &middot; {product.weight}
            </p>

            <h1 className="font-serif text-2xl sm:text-3xl lg:text-[32px] font-normal text-neutral-900 leading-tight mb-2.5">
              {product.title}
            </h1>

            <p className="font-mulish text-lg sm:text-xl font-medium text-neutral-900 mb-6">
              {product.priceFormatted}
            </p>

            {/* Quantity Selector */}
            <div className="flex flex-col gap-2 mb-6">
              <span className="font-mulish text-xs text-neutral-700">
                Quantity *
              </span>
              <div className="inline-flex items-center border border-neutral-300 h-10 w-28">
                <button
                  type="button"
                  onClick={decrementQty}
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
                  onClick={incrementQty}
                  aria-label="Increase quantity"
                  className="w-9 h-full flex items-center justify-center text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            {/* Action Buttons: ADD TO CART + Wishlist + Buy Now */}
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

              {cartNotice && (
                <p className="font-mulish text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 px-3.5 py-2.5">
                  {cartNotice}
                </p>
              )}
            </div>

            {/* Product Description */}
            <div className="font-mulish text-[13.5px] sm:text-sm text-neutral-700 leading-[1.7] space-y-4 mb-8">
              <p>{product.description}</p>
              <p className="text-xs text-neutral-600">
                <span className="font-semibold text-neutral-900">
                  Contains no emulsifiers &amp; preservatives.
                </span>{" "}
                Net wt. {product.weight}. Best before: {product.bestBefore}.
              </p>
              <p className="text-xs text-neutral-600">
                <span className="font-semibold text-neutral-900">
                  Manufactured &amp; Marketed by:
                </span>{" "}
                {product.manufacturer} &middot; FSSAI Lic. No. {product.fssai}
              </p>
            </div>

            {/* Product Detail Accordions */}
            <div className="w-full border-t border-neutral-200 divide-y divide-neutral-200">
              {/* Storage Information */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleSection("storage")}
                  aria-expanded={openSection === "storage"}
                  className="w-full py-4 flex items-center justify-between text-left cursor-pointer"
                >
                  <span className="font-serif text-base sm:text-lg text-neutral-900">
                    Storage Information
                  </span>
                  <span className="text-lg text-neutral-600 leading-none">
                    {openSection === "storage" ? "−" : "+"}
                  </span>
                </button>
                {openSection === "storage" && (
                  <div className="pb-5 space-y-3 font-mulish text-xs sm:text-[13px] text-neutral-600 leading-relaxed">
                    <p>
                      {product.storageInfo.usageLine}
                      <br />
                      {product.storageInfo.storageLine}
                    </p>
                    <p>
                      <strong className="font-semibold text-neutral-900">
                        {product.storageInfo.freshnessLabel}
                      </strong>{" "}
                      {product.storageInfo.freshnessDuration}
                      <br />
                      {product.storageInfo.freshnessNote}
                    </p>
                  </div>
                )}
              </div>

              {/* Ingredients */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleSection("ingredients")}
                  aria-expanded={openSection === "ingredients"}
                  className="w-full py-4 flex items-center justify-between text-left cursor-pointer"
                >
                  <span className="font-serif text-base sm:text-lg text-neutral-900">
                    Ingredients
                  </span>
                  <span className="text-lg text-neutral-600 leading-none">
                    {openSection === "ingredients" ? "−" : "+"}
                  </span>
                </button>
                {openSection === "ingredients" && (
                  <div className="pb-5 font-mulish text-xs sm:text-[13px] text-neutral-600 leading-relaxed">
                    <p>
                      {product.ingredientsContent.summaryLine}
                      <br />
                      {product.ingredientsContent.purityLine}
                    </p>
                  </div>
                )}
              </div>

              {/* Nutritional Values */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleSection("nutrition")}
                  aria-expanded={openSection === "nutrition"}
                  className="w-full py-4 flex items-center justify-between text-left cursor-pointer"
                >
                  <span className="font-serif text-base sm:text-lg text-neutral-900">
                    Nutritional Values
                  </span>
                  <span className="text-lg text-neutral-600 leading-none">
                    {openSection === "nutrition" ? "−" : "+"}
                  </span>
                </button>
                {openSection === "nutrition" && (
                  <div className="pb-5 space-y-3 font-mulish text-xs sm:text-[13px] text-neutral-600 leading-relaxed">
                    <p>{product.nutritionValues.note}</p>
                    <ul className="list-disc pl-5 space-y-1 text-neutral-700">
                      {product.nutritionValues.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <p>{product.nutritionValues.disclaimer}</p>
                  </div>
                )}
              </div>

              {/* Allergens */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleSection("allergens")}
                  aria-expanded={openSection === "allergens"}
                  className="w-full py-4 flex items-center justify-between text-left cursor-pointer"
                >
                  <span className="font-serif text-base sm:text-lg text-neutral-900">
                    Allergens
                  </span>
                  <span className="text-lg text-neutral-600 leading-none">
                    {openSection === "allergens" ? "−" : "+"}
                  </span>
                </button>
                {openSection === "allergens" && (
                  <div className="pb-5 font-mulish text-xs sm:text-[13px] text-neutral-600 leading-relaxed">
                    <p>
                      {product.allergens.primaryLine}
                      <br />
                      {product.allergens.facilityLine}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {lightboxIndex !== null &&
        product.images[lightboxIndex] &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={product.images[lightboxIndex].alt}
            onClick={() => setLightboxIndex(null)}
            className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4 sm:p-8 cursor-pointer"
          >
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                setLightboxIndex(null);
              }}
              aria-label="Close full size image"
              className="absolute top-4 right-4 sm:top-6 sm:right-6 z-10 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 6L6 18" />
                <path d="M6 6l12 12" />
              </svg>
            </button>

            {product.images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    setLightboxIndex(
                      (lightboxIndex - 1 + product.images.length) %
                        product.images.length
                    );
                  }}
                  aria-label="Previous image"
                  className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <svg
                    className="w-5 h-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M19 12H5" />
                    <path d="M11 18l-6-6 6-6" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    setLightboxIndex(
                      (lightboxIndex + 1) % product.images.length
                    );
                  }}
                  aria-label="Next image"
                  className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <svg
                    className="w-5 h-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14" />
                    <path d="M13 6l6 6-6 6" />
                  </svg>
                </button>
              </>
            )}

            <Image
              src={product.images[lightboxIndex].src}
              alt={product.images[lightboxIndex].alt}
              width={1200}
              height={1200}
              sizes="92vw"
              priority
              onClick={(event) => event.stopPropagation()}
              className="w-[min(92vw,76vh)] h-auto object-contain select-none cursor-default"
            />

            {product.images.length > 1 && (
              <span
                onClick={(event) => event.stopPropagation()}
                className="font-mulish text-xs tracking-wider text-white/80 absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 cursor-default"
              >
                {lightboxIndex + 1} / {product.images.length}
              </span>
            )}
          </div>,
          document.body
        )}
    </section>
  );
}
