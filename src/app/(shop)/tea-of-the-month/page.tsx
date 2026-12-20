import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { TeaOfTheMonthSection } from "@/components/sections/tea-of-the-month/TeaOfTheMonthSection";
import { FooterSection } from "@/components/sections/FooterSection";
import { FloatingActionButtons } from "@/components/floating-action-buttons";

export const metadata: Metadata = {
  title: "Jenwey Tea of the Month Club | Jenwey Tea Co.",
  description:
    "A new Jenwey blend every month, chosen by the Tea Master, with flexible gifting durations.",
};

export default function TeaOfTheMonthPage() {
  return (
    <div className="min-h-screen bg-[#131313] text-[#f5f5f5] flex flex-col selection:bg-amber-900/40 selection:text-amber-100">
      <Navbar />

      <main className="flex-1 flex flex-col">
        <TeaOfTheMonthSection />
        <FooterSection showTestimonials={false} showSeal={false} />
      </main>

      <FloatingActionButtons />
    </div>
  );
}
