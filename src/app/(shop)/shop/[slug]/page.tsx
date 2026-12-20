import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { ProductDetail } from "@/components/sections/shop/ProductDetail";
import { FooterSection } from "@/components/sections/FooterSection";
import { FloatingActionButtons } from "@/components/floating-action-buttons";
import { SHOP_PRODUCTS, getProductBySlug } from "@/data/shop-products";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return SHOP_PRODUCTS.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) {
    return { title: "Product Not Found | Jenwey Tea Co." };
  }

  return {
    title: `${product.title} | Shop`,
    description: product.description,
  };
}

async function ProductDetails({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return <ProductDetail product={product} />;
}

function ProductDetailsSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading product details"
      className="relative z-20 w-full flex-1 bg-white text-neutral-900 pt-10 sm:pt-14 pb-24 sm:pb-32 px-4 sm:px-6 lg:px-12 xl:px-16"
    >
      <div className="w-full max-w-[1280px] mx-auto">
        <div className="h-4 w-56 bg-neutral-200 animate-pulse mb-8 sm:mb-10" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 xl:gap-16 items-start">
          <div className="lg:col-span-6 flex flex-col gap-4 sm:gap-5">
            <div className="w-full aspect-square bg-neutral-100 animate-pulse" />
          </div>
          <div className="lg:col-span-6 flex flex-col items-start w-full">
            <div className="h-3.5 w-32 bg-neutral-200 animate-pulse mb-3" />
            <div className="h-9 w-3/4 bg-neutral-200 animate-pulse mb-3" />
            <div className="h-6 w-24 bg-neutral-200 animate-pulse mb-6" />
            <div className="h-10 w-28 bg-neutral-200 animate-pulse mb-6" />
            <div className="w-full h-11 bg-neutral-200 animate-pulse mb-3" />
            <div className="w-full h-11 bg-neutral-200 animate-pulse mb-7" />
            <div className="w-full space-y-2.5">
              <div className="h-4 w-full bg-neutral-100 animate-pulse" />
              <div className="h-4 w-11/12 bg-neutral-100 animate-pulse" />
              <div className="h-4 w-4/5 bg-neutral-100 animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function ShopProductPage({ params }: ProductPageProps) {
  return (
    <div className="min-h-screen bg-[#131313] text-[#f5f5f5] flex flex-col selection:bg-amber-900/40 selection:text-amber-100">
      <Navbar />

      <main className="flex-1 flex flex-col">
        <Suspense fallback={<ProductDetailsSkeleton />}>
          <ProductDetails params={params} />
        </Suspense>
        <FooterSection showTestimonials={false} showSeal={false} />
      </main>

      <FloatingActionButtons />
    </div>
  );
}
