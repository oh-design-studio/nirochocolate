import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { JournalHero } from "@/components/sections/journal/JournalHero";
import { JournalFeed } from "@/components/sections/journal/JournalFeed";
import { FooterSection } from "@/components/sections/FooterSection";
import { FloatingActionButtons } from "@/components/floating-action-buttons";

export const metadata: Metadata = {
  title: "Lisa's Journal | Jenwey Tea Co.",
  description:
    "Tea, travel and steeped rituals from our atelier and hospitality partners.",
};

export default function JournalPage() {
  return (
    <div className="min-h-screen bg-[#131313] text-[#f5f5f5] flex flex-col selection:bg-amber-900/40 selection:text-amber-100">
      {/* 1. Header / Navigation Bar */}
      <Navbar />

      {/* 2. Main Page Content */}
      <main className="flex-1 flex flex-col">
        <JournalHero />
        <JournalFeed />
        <FooterSection showTestimonials={false} showSeal={false} />
      </main>

      {/* 3. Sticky Floating Action Buttons (Search & Let's Chat!) */}
      <FloatingActionButtons />
    </div>
  );
}
