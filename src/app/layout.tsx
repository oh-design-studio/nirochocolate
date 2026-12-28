import type { Metadata } from "next";
import { Playfair_Display, Inter, Libre_Baskerville, Mulish } from "next/font/google";
import { SmoothScroll } from "@/components/providers/smooth-scroll";
import { AuthProvider } from "@/components/providers/auth-provider";
import { CartProvider } from "@/components/providers/cart-provider";
import { ToastProvider } from "@/components/providers/toast-provider";
import { CartDrawer } from "@/components/cart-drawer";
import { getInitialAuthUser } from "@/lib/supabase/auth";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "600"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const libreBaskerville = Libre_Baskerville({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal"],
  variable: "--font-baskerville",
  display: "swap",
});

const mulish = Mulish({
  subsets: ["latin"],
  variable: "--font-mulish",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Jenwey Tea Co. | Luxury Loose Leaf Tea & Hospitality",
  description: "Boutique loose-leaf tea blends and luxury hospitality tea.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialUserPromise = getInitialAuthUser();

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${playfair.variable} ${inter.variable} ${libreBaskerville.variable} ${mulish.variable} antialiased dark`}
    >
      <body className="font-sans min-h-screen flex flex-col bg-[#131313] text-[#f5f5f5] antialiased">
        <ToastProvider>
          <AuthProvider initialUserPromise={initialUserPromise}>
            <CartProvider>
              <SmoothScroll>{children}</SmoothScroll>
              <CartDrawer />
            </CartProvider>
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
