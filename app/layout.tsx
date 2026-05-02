import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
});

export const metadata: Metadata = {
  title: {
    default: "STORE — Modern Commerce",
    template: "%s | STORE",
  },
  description: "Curated products for the modern lifestyle.",
  keywords: ["ecommerce", "shop", "products", "store"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-ink-50 text-ink-950 antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
