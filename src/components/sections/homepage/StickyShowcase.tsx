import React from "react";
import Image from "next/image";
import { ParallaxImage } from "@/components/motion/parallax-image";
import { ShowcasePanel, type ShowcaseProduct } from "./ShowcasePanel";
import { StickyShowcaseMotion } from "./StickyShowcaseMotion";

export const SHOWCASE_PRODUCTS: ShowcaseProduct[] = [
  {
    id: "blooming-tea-ball-gift-set",
    title: "Blooming Tea Ball Gift Set",
    label: "SEASONAL GIFT SET",
    description:
      "Hand tied blooming tea ball gift set, stunning blooming teas crafted by our artisans in China - known as Double Happiness. Flowers, herbs, tea leaves make up this beautiful Signature Jenwey Tea gift set. Tied with our Jenwey black ribbon.",
    leftImage: "/images/blooming-tea-balls.webp",
    rightImage: "/images/tea-lifestyle.webp",
    href: "#buy-blooming-gift-set",
  },
  {
    id: "hand-made-tea-cakes",
    title: "Hand Made Tea Cakes",
    label: "EXCLUSIVE HAND MADE TEA CAKES GIFT SET",
    description:
      "Designed by Lisa Marie - Made Exclusively by our farmers in China. Hand made Tea Cakes - Preserve the tea - beautifully packaged and ready to brew. Simply break a small piece from your cake and infuse in your teapot Each cake brews up to 20 pots",
    leftImage: "/images/tea-cakes-lifestyle.webp",
    rightImage: "/images/tea-disks.webp",
    href: "#buy-tea-cakes",
  },
  {
    id: "jenwey-luxe-fall-teas",
    title: "Jenwey Luxe Fall Teas",
    label: "",
    description:
      "Immerse yourself in the luxurious indulgence of Jenwey Teas' latest masterpieces - Cloves, cinnamons, ginger!!\nEach sip unveils a vibrant dance of flavors\nThis, dear connoisseur, is more than just tea - it's a transcendent journey, a moment of respite wrapped in the allure of fine ingredients and exceptional craft.\nA luxury in every sip, an escapade in every glass.",
    buttonText: "SHOP NOW",
    leftImage: "/images/luxe-fall-tea.webp",
    rightImage: "",
    href: "#shop-luxe-fall-teas",
  },
];

function LeftColumn() {
  return (
    <div className="relative w-full h-full bg-white overflow-hidden">
      {/* 1. Base Layer: Blooming Tea Balls */}
      <div className="absolute inset-0 z-10 w-full h-full bg-white flex items-center justify-center p-8 sm:p-10 lg:p-12 xl:p-16">
        <div
          data-showcase-item-blooming
          className="relative w-full h-full flex items-center justify-center will-change-transform"
        >
          <Image
            src="/images/blooming-tea-balls.webp"
            alt="Blooming Tea Balls"
            fill
            sizes="(min-width: 1024px) 33vw, 500px"
            className="object-contain object-center"
          />
        </div>
      </div>

      {/* 2. Phase 2 Layer: Green cocktail lifestyle photo */}
      <div
        data-showcase-left-phase2
        className="absolute inset-0 z-20 w-full h-full bg-[#224225] overflow-hidden will-change-transform"
      >
        <div
          data-showcase-parallax-cocktail
          className="absolute inset-0 h-[116%] -top-[8%] w-full will-change-transform"
        >
          <Image
            src="/images/tea-cakes-lifestyle.webp"
            alt="Hand Made Tea Cakes Cocktails"
            fill
            sizes="(min-width: 1024px) 33vw, 100vw"
            className="object-cover object-center w-full h-full"
          />
        </div>
        {/* Black bottom-to-top curtain reveal */}
        <div
          data-showcase-curtain-cocktail
          aria-hidden="true"
          className="absolute inset-0 z-10 bg-[#131313] pointer-events-none origin-top will-change-transform motion-reduce:hidden"
        />
      </div>

      {/* 3. Phase 4 Layer: Luxe Fall Tea loose leaf photo on white */}
      <div
        data-showcase-left-phase4
        className="absolute inset-0 z-30 w-full h-full bg-white flex items-center justify-center p-8 sm:p-10 lg:p-12 xl:p-16 overflow-hidden will-change-transform"
      >
        <div
          data-showcase-item-luxe
          className="relative w-full h-full flex items-center justify-center will-change-transform"
        >
          <Image
            src="/images/luxe-fall-tea.webp"
            alt="Jenwey Luxe Fall Teas"
            fill
            sizes="(min-width: 1024px) 33vw, 500px"
            className="object-contain object-center"
          />
        </div>
      </div>
    </div>
  );
}

function MiddleSection({ products }: { products: ShowcaseProduct[] }) {
  return (
    <div className="relative w-full h-full bg-[#171717] overflow-hidden">
      {/* 1. Base Track: Panel 1 (Black text) and Panel 2 (White Tea Disks) */}
      <div
        data-showcase-middle-track
        className="w-full h-[200%] flex flex-col will-change-transform"
      >
        {/* Panel 1: Black Text Panel (Blooming Tea Ball Gift Set) */}
        <div className="w-full h-1/2 flex items-center justify-start">
          <ShowcasePanel product={products[0]} />
        </div>

        {/* Panel 2: White Tea Disks Image Panel */}
        <div className="w-full h-1/2 bg-white flex items-center justify-center p-8 sm:p-10 lg:p-12 xl:p-16">
          <div
            data-showcase-item-disks
            className="relative w-full h-full flex items-center justify-center will-change-transform"
          >
            <Image
              src="/images/tea-disks.webp"
              alt="Artisan Tea Disks"
              fill
              sizes="(min-width: 1024px) 33vw, 500px"
              className="object-contain object-center"
            />
          </div>
        </div>
      </div>

      {/* 2. Phase 3 Layer: Tea Box Gift Set on white */}
      <div
        data-showcase-middle-phase3
        className="absolute inset-0 z-20 w-full h-full bg-white flex items-center justify-center p-8 sm:p-10 lg:p-12 xl:p-16 overflow-hidden will-change-transform"
      >
        <div
          data-showcase-item-box
          className="relative w-full h-full flex items-center justify-center will-change-transform"
        >
          <Image
            src="/images/tea-box.webp"
            alt="Hand Made Tea Cakes Gift Box Set"
            fill
            sizes="(min-width: 1024px) 33vw, 500px"
            className="object-contain object-center"
          />
        </div>
      </div>

      {/* 3. Phase 5 Layer: Jenwey Luxe Fall Teas black text panel */}
      <div
        data-showcase-middle-phase5
        className="absolute inset-0 z-30 w-full h-full bg-[#171717] flex items-center justify-start will-change-transform"
      >
        <ShowcasePanel product={products[2]} />
      </div>
    </div>
  );
}

function RightColumn({ product }: { product: ShowcaseProduct }) {
  return (
    <div className="relative w-full h-full bg-[#1a2e1d] overflow-hidden">
      {/* 1. Base Layer: Teapot Lifestyle Photo on Green */}
      <div className="absolute inset-0 z-10 w-full h-full bg-[#1a2e1d] overflow-hidden">
        <div
          data-showcase-parallax-teapot
          className="absolute inset-0 h-[116%] -top-[8%] w-full will-change-transform"
        >
          <Image
            src="/images/tea-lifestyle.webp"
            alt="Lifestyle Tea Table"
            fill
            sizes="(min-width: 1024px) 33vw, 100vw"
            className="object-cover object-left w-full h-full"
          />
        </div>
        {/* Black bottom-to-top curtain reveal */}
        <div
          data-showcase-curtain-teapot
          aria-hidden="true"
          className="absolute inset-0 z-10 bg-[#131313] pointer-events-none origin-top will-change-transform motion-reduce:hidden"
        />
      </div>

      {/* 2. Top Layer: Black Text Panel (Hand Made Tea Cakes) */}
      <div
        data-showcase-right-phase2
        className="absolute inset-0 z-20 w-full h-full bg-[#171717] flex items-center justify-start will-change-transform"
      >
        <ShowcasePanel product={product} />
      </div>
    </div>
  );
}

/* =========================================================
   MAIN STICKY SHOWCASE COMPONENT
   ========================================================= */

export function StickyShowcase() {
  return (
    <StickyShowcaseMotion className="relative w-full bg-[#131313] border-t border-white/5 h-auto lg:h-[600vh]">
      {/* =========================================================
          DESKTOP PINNED CONTAINER (Sticky below 88px navbar)
         ========================================================= */}
      <div className="hidden lg:block sticky top-[88px] w-full h-[calc(100vh-88px)] min-h-[640px] xl:min-h-[700px] overflow-hidden">
        <div className="grid grid-cols-3 w-full h-full">
          {/* Column 1: Left Column (Tea balls -> Cocktails -> Luxe Fall Tea) */}
          <LeftColumn />

          {/* Column 2: Middle Section (Blooming text -> Tea disks -> Tea box -> Luxe Fall Teas text) */}
          <MiddleSection products={SHOWCASE_PRODUCTS} />

          {/* Column 3: Right Column (Teapot photo -> Black Hand Made Tea Cakes text) */}
          <RightColumn product={SHOWCASE_PRODUCTS[1]} />
        </div>
      </div>

      {/* =========================================================
          MOBILE & TABLET RESPONSIVE STACKED LAYOUT (< lg)
         ========================================================= */}
      <div className="lg:hidden flex flex-col w-full divide-y divide-white/5">
        {/* Product 1: Blooming Tea Balls */}
        <div className="relative w-full h-[48vh] sm:h-[58vh] min-h-[320px] sm:min-h-[400px] bg-white flex items-center justify-center p-6 sm:p-8 overflow-hidden">
          <div className="relative w-full h-full flex items-center justify-center">
            <Image
              src="/images/blooming-tea-balls.webp"
              alt="Blooming Tea Balls"
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 500px, 90vw"
              className="object-contain object-center"
            />
          </div>
        </div>

        <div className="w-full py-12 sm:py-16 px-6 bg-[#171717]">
          <ShowcasePanel product={SHOWCASE_PRODUCTS[0]} />
        </div>

        {/* Hero Green Lifestyle Visual */}
        <ParallaxImage
          src="/images/tea-lifestyle.webp"
          alt="Lifestyle Tea Table"
          className="relative w-full h-[52vh] sm:h-[62vh] min-h-[340px] sm:min-h-[440px] bg-[#1a2e1d]"
          imageClassName="object-cover object-center w-full h-full"
          intensity={0.1}
        />

        {/* Product 2: Hand Made Tea Cakes */}
        <div className="relative w-full h-[48vh] sm:h-[58vh] min-h-[320px] sm:min-h-[400px] bg-white flex items-center justify-center p-6 sm:p-8 overflow-hidden">
          <div className="relative w-full h-full flex items-center justify-center">
            <Image
              src="/images/tea-disks.webp"
              alt="Artisan Tea Disks"
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 500px, 90vw"
              className="object-contain object-center"
            />
          </div>
        </div>

        <div className="relative w-full h-[48vh] sm:h-[58vh] min-h-[320px] sm:min-h-[400px] bg-white flex items-center justify-center p-6 sm:p-8 overflow-hidden">
          <div className="relative w-full h-full flex items-center justify-center">
            <Image
              src="/images/tea-box.webp"
              alt="Hand Made Tea Cakes Gift Box Set"
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 500px, 90vw"
              className="object-contain object-center"
            />
          </div>
        </div>

        <div className="w-full py-12 sm:py-16 px-6 bg-[#171717]">
          <ShowcasePanel product={SHOWCASE_PRODUCTS[1]} />
        </div>

        {/* Product 3: Jenwey Luxe Fall Teas */}
        <div className="relative w-full h-[48vh] sm:h-[58vh] min-h-[320px] sm:min-h-[400px] bg-white flex items-center justify-center p-6 sm:p-8 overflow-hidden">
          <div className="relative w-full h-full flex items-center justify-center">
            <Image
              src="/images/luxe-fall-tea.webp"
              alt="Jenwey Luxe Fall Teas"
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 500px, 90vw"
              className="object-contain object-center"
            />
          </div>
        </div>

        <div className="w-full py-12 sm:py-16 px-6 bg-[#171717]">
          <ShowcasePanel product={SHOWCASE_PRODUCTS[2]} />
        </div>
      </div>
    </StickyShowcaseMotion>
  );
}
