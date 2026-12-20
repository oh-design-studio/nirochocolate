import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { GiftCardSection } from "@/components/sections/gift-card/GiftCardSection";
import { FooterSection } from "@/components/sections/FooterSection";
import { FloatingActionButtons } from "@/components/floating-action-buttons";

export const metadata: Metadata = {
  title: "Gift Card | Jenwey Tea Co.",
  description:
    "Send a digital Jenwey Gift Card by email with your personal message.",
};

export default function GiftCardPage() {
  return (
    <div className="min-h-screen bg-[#131313] text-[#f5f5f5] flex flex-col selection:bg-amber-900/40 selection:text-amber-100">
      <Navbar />

      <main className="flex-1 flex flex-col">
        <GiftCardSection />
        <FooterSection showTestimonials={false} showSeal={false} />
      </main>

      <FloatingActionButtons />
    </div>
  );
}
