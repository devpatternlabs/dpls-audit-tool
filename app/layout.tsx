import type { Metadata, Viewport } from "next";
import { Poppins, JetBrains_Mono } from "next/font/google";
import { GoogleTagManager } from "@next/third-parties/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://audit.devpatternlabs.com"),
  title: "Free Website Speed Audit | Dev Pattern Labs",
  description:
    "Check mobile and desktop speed, crawl health and AI readability. Get a fixed-price fix plan.",
  keywords: [
    "free website speed audit",
    "Dev Pattern Labs audit",
    "Google PageSpeed audit",
    "Core Web Vitals test",
    "AI readability audit",
    "crawl health check",
    "AEO audit",
  ],
  authors: [{ name: "Dev Pattern Labs", url: "https://devpatternlabs.com" }],
  alternates: {
    canonical: "https://audit.devpatternlabs.com/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    title: "Free Website Speed Audit | Dev Pattern Labs",
    description:
      "Check mobile and desktop speed, crawl health and AI readability. Get a fixed-price fix plan.",
    url: "https://audit.devpatternlabs.com/",
    siteName: "Dev Pattern Labs Audit Engine",
    images: [
      {
        url: "https://devpatternlabs.com/images/dev-pattern-labs-web-development-agency.webp",
        alt: "Free Website Speed Audit by Dev Pattern Labs",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Website Speed Audit | Dev Pattern Labs",
    description:
      "Check mobile and desktop speed, crawl health and AI readability. Get a fixed-price fix plan.",
    images: ["https://devpatternlabs.com/images/dev-pattern-labs-web-development-agency.webp"],
  },
  icons: {
    icon: "/images/dev-pattern-labs-logo-icon.webp",
    shortcut: "/images/dev-pattern-labs-logo-icon.webp",
    apple: "/images/dev-pattern-labs-logo-icon.webp",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

const aeoJsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": "https://devpatternlabs.com/#organization",
    name: "Dev Pattern Labs",
    url: "https://devpatternlabs.com/",
    sameAs: [
      "https://github.com/devpatternlabs",
      "https://audit.devpatternlabs.com/",
      "https://postsprintai.devpatternlabs.com/",
      "https://blogs.devpatternlabs.com/",
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": "https://audit.devpatternlabs.com/#website",
    url: "https://audit.devpatternlabs.com/",
    name: "Free Website Speed Audit | Dev Pattern Labs",
    description:
      "Check mobile and desktop speed, crawl health and AI readability. Get a fixed-price fix plan.",
    publisher: { "@id": "https://devpatternlabs.com/#organization" },
  },
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": "https://audit.devpatternlabs.com/#tool",
    name: "PatternAudit by Dev Pattern Labs",
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Web",
    url: "https://audit.devpatternlabs.com/",
    description:
      "Check mobile and desktop Google PageSpeed performance, crawl health, and AI readability with a fixed-price fix plan.",
    creator: { "@id": "https://devpatternlabs.com/#organization" },
    offers: [
      { "@type": "Offer", name: "Free scan", price: "0", priceCurrency: "USD" },
      { "@type": "Offer", name: "Speed fix", price: "199", priceCurrency: "USD" },
      { "@type": "Offer", name: "Performance sprint", price: "599", priceCurrency: "USD" },
      { "@type": "Offer", name: "Care plan", price: "999", priceCurrency: "USD" },
    ],
  },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${poppins.variable} ${jetbrainsMono.variable} scroll-smooth`}>
      <GoogleTagManager gtmId="GTM-NZ62J3TV" />
      <body className="min-h-screen bg-[#f8fafc] text-slate-900 font-poppins antialiased selection:bg-blue-600 selection:text-white flex flex-col justify-between">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(aeoJsonLd) }}
        />
        <Header />
        <main className="relative z-10 flex-grow">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
