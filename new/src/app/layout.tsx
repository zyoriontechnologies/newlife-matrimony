import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const monoCode = JetBrains_Mono({
  variable: "--font-mono-code",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://newlife-matrimony-demo.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE_URL}/index`),
  title: {
    default: "NewLife Matrimony — Meaningful Connections Without the Noise",
    template: "%s | NewLife Matrimony",
  },
  description:
    "Discover verified matrimonial profiles across South and North India. Free registration, relevant filters, and direct Email, Phone, and WhatsApp contact access.",
  alternates: {
    canonical: `${SITE_URL}/index`,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: `${SITE_URL}/index`,
    siteName: "NewLife Matrimony",
    title: "NewLife Matrimony — Direct & Respectful Matchmaking",
    description:
      "Discover verified matrimonial profiles across South and North India. Free profile registration and 30-day direct contact access.",
  },
  twitter: {
    card: "summary_large_image",
    title: "NewLife Matrimony",
    description:
      "Meaningful connections across South and North India. Free profile registration.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "NewLife Matrimony",
    url: `${SITE_URL}/index`,
    description:
      "Direct, respectful matrimonial platform serving South and North India.",
    areaServed: "IN",
  };

  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${cormorant.variable} ${monoCode.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[#FAF8F4] text-[#141E28]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-[#1E5B46] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Navbar />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
