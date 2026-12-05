import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import type { CSSProperties } from "react";
import "./globals.css";

import { MotionRuntime } from "@/components/MotionRuntime";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { colorCssVars, hex } from "@/lib/color-tokens";
import { subject } from "@/lib/content";
import { motionCssVars } from "@/lib/motion-tokens";
import { siteConfig } from "@/lib/site";

// One face for display and text: Geist, display set tight at weight 500.
// next/font self-hosts and subsets it, and preloads it (display weight too).
const sans = Geist({
  subsets: ["latin"],
  variable: "--font-sans-face",
  display: "swap",
});

// Data, labels and metadata: timestamps, facts, metrics, the agent trace.
const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

// The Home showcase headline: a high-contrast serif set in capitals, against
// the sans everywhere else. One weight, self-hosted and preloaded.
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif-face",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: siteConfig.url ? new URL(siteConfig.url) : undefined,
  title: {
    default: siteConfig.title,
    template: `${subject.name} — %s`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  authors: [{ name: subject.name, url: siteConfig.url }],
  creator: subject.name,
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: siteConfig.name,
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: hex("bg"),
  colorScheme: "dark",
};

// Palette and motion tokens as custom properties on <html>: one source for
// CSS, JS and the OG renderer.
const rootVars = { ...colorCssVars, ...motionCssVars } as CSSProperties;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${mono.variable} ${serif.variable}`}
      style={rootVars}
    >
      <body>
        {/* The aura: slow fields of light behind every page (CSS only). */}
        <div className="aura" aria-hidden="true">
          <span className="aura-light aura-warm" />
          <span className="aura-light aura-cool" />
          <span className="aura-light aura-ember" />
        </div>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SiteHeader />
        {children}
        <SiteFooter />
        <MotionRuntime />
      </body>
    </html>
  );
}
