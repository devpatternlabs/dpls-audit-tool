import type { Metadata, Viewport } from "next";
import { Poppins, JetBrains_Mono } from "next/font/google";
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
  title: "Dev Pattern Labs | Website Speed, Core Web Vitals & AI Architecture Audit Tool",
  description:
    "Official website performance, Google crawling, and AI reading audit engine by Dev Pattern Labs. Uncover mobile bottlenecks and generate a 24–48h optimization roadmap.",
  keywords: [
    "Dev Pattern Labs audit",
    "website audit tool",
    "Google PageSpeed audit",
    "Core Web Vitals test",
    "Next.js 15 optimization",
    "WordPress speed optimization",
    "AI reading audit",
    "AEO audit",
    "14-day sprint",
  ],
  authors: [{ name: "Dev Pattern Labs", url: "https://devpatternlabs.com" }],
  openGraph: {
    type: "website",
    title: "Dev Pattern Labs | Website Speed, Core Web Vitals & AI Architecture Audit Tool",
    description:
      "Official website performance, Google crawling, and AI reading audit engine by Dev Pattern Labs. Uncover mobile bottlenecks and generate a 24–48h optimization roadmap.",
    url: "https://audit.devpatternlabs.com",
    siteName: "Dev Pattern Labs Audit Engine",
    images: [
      {
        url: "https://devpatternlabs.com/images/dev-pattern-labs-web-development-agency.webp",
        alt: "Dev Pattern Labs Website Audit Engine",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Dev Pattern Labs | Website Speed, Core Web Vitals & AI Architecture Audit Tool",
    description:
      "Official website performance and architectural audit tool by Dev Pattern Labs. Real Google PageSpeed telemetry and 24–48h optimization roadmap.",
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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${poppins.variable} ${jetbrainsMono.variable} scroll-smooth`}>
      <body className="min-h-screen bg-[#f8fafc] text-slate-900 font-poppins antialiased selection:bg-blue-600 selection:text-white flex flex-col justify-between">
        <Header />
        <main className="relative z-10 flex-grow">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
