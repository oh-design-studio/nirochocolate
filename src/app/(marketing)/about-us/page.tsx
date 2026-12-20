import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { AboutHero } from "@/components/sections/about-us/AboutHero";
import { AboutPartnership } from "@/components/sections/about-us/AboutPartnership";
import { PremiumFarmersBanner } from "@/components/sections/about-us/PremiumFarmersBanner";
import { FooterSection } from "@/components/sections/FooterSection";
import { FloatingActionButtons } from "@/components/floating-action-buttons";

export const metadata: Metadata = {
  title: "About Us | Jenwey Tea Co.",
  description:
    "For hotels, resorts and private clubs seeking a tea program worthy of their guests.",
};

export default function AboutUsPage() {
  return (
    <div className="min-h-screen bg-[#131313] text-[#f5f5f5] flex flex-col selection:bg-amber-900/40 selection:text-amber-100">
      {/* 1. Header / Navigation Bar */}
      <Navbar />

      {/* 2. Main Page Content */}
      <main className="flex-1 flex flex-col">
        <AboutHero />
        <AboutPartnership />
        <PremiumFarmersBanner />
        <FooterSection showTestimonials={false} showSeal={false} />
      </main>

      {/* 3. Sticky Floating Action Buttons (Search & Let's Chat!) */}
      <FloatingActionButtons />
    </div>
  );
}
