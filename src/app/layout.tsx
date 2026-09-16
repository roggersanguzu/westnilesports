import type { Metadata } from "next";
import { Manrope, Oswald } from "next/font/google";
import "./globals.css";
import "./editorial.css";
import PreferencesProvider from "@/components/PreferencesProvider";
import WhatsAppSupport from "@/components/WhatsAppSupport";
import PageAnalytics from "@/components/PageAnalytics";
import InteractionEffects from "@/components/InteractionEffects";
const manrope = Manrope({ variable: "--font-body", subsets: ["latin"] });
const oswald = Oswald({ variable: "--font-display", subsets: ["latin"] });
export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  ),
  title: "West Nile Sports | Our Game. Our Voice.",
  description:
    "Independent reporting, live scores, fixtures and analysis covering football, volleyball, basketball, athletics and every major sport in West Nile.",
  keywords: [
    "West Nile sports",
    "Arua sports",
    "Uganda football",
    "Onduparaka FC",
    "Paidha Black Angels",
    "West Nile volleyball",
    "Uganda sports news",
  ],
  authors: [{ name: "West Nile Sports" }],
  creator: "West Nile Sports",
  publisher: "West Nile Sports",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_UG",
    siteName: "West Nile Sports",
    title: "West Nile Sports | Official regional sports coverage",
    description:
      "Independent reporting, fixtures, results and analysis for West Nile leagues, district football and Uganda sport.",
    images: [
      {
        url: "/images/uganda/uganda-football-lineup.webp",
        width: 2400,
        height: 1656,
        alt: "Team portrait at Uganda's 2025 Bika football tournament",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@westnilesports",
    creator: "@westnilesports",
    images: ["/images/uganda/uganda-football-lineup.webp"],
  },
  icons: { icon: [{ url: "/favicon.ico", sizes: "16x16 32x32 48x48" }, { url: "/favicon-32.png", sizes: "32x32", type: "image/png" }] },
  category: "sports",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsMediaOrganization",
    name: "West Nile Sports",
    url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    logo:
      process.env.NEXT_PUBLIC_OFFICIAL_LOGO_URL ||
      `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/images/official-logo-source.png`,
    sameAs: ["https://x.com/westnilesports"],
    areaServed: ["West Nile", "Uganda"],
  };
  return (
    <html lang="en-UG">
      <body className={`${manrope.variable} ${oswald.variable}`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <PreferencesProvider>{children}<InteractionEffects /><PageAnalytics/><WhatsAppSupport /></PreferencesProvider>
      </body>
    </html>
  );
}
