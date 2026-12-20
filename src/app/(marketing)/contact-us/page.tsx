import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { ContactHero } from "@/components/sections/contact-us/ContactHero";
import { ContactFormSection } from "@/components/sections/contact-us/ContactFormSection";
import { FooterSection } from "@/components/sections/FooterSection";
import { FloatingActionButtons } from "@/components/floating-action-buttons";

export const metadata: Metadata = {
  title: "Contact Us | Jenwey Tea Co.",
  description:
    "Our tea consultants are available around the clock. Call us or write to us here, and we will curate the right blend for you.",
};

export default function ContactUsPage() {
  return (
    <div className="min-h-screen bg-[#131313] text-[#f5f5f5] flex flex-col selection:bg-amber-900/40 selection:text-amber-100">
      {/* 1. Header / Navigation Bar */}
      <Navbar />

      {/* 2. Main Page Content */}
      <main className="flex-1 flex flex-col">
        <ContactHero />
        <ContactFormSection />
        <FooterSection showTestimonials={false} showSeal={false} />
      </main>

      {/* 3. Sticky Floating Action Buttons (Search & Let's Chat!) */}
      <FloatingActionButtons />
    </div>
  );
}
