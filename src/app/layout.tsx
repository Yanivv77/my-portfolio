import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import type { CSSProperties } from "react";
import "./globals.css";

import { AuraCanvas } from "@/components/AuraCanvas";
import { BootRecovery } from "@/components/BootRecovery";
import { MotionRuntime } from "@/components/MotionRuntime";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { colorCssVars, hex } from "@/lib/color-tokens";
import { subject } from "@/lib/content";
import { motionCssVars } from "@/lib/motion-tokens";
import { ogBase, siteConfig } from "@/lib/site";

// One face for the voice and the text: Geist. The large voice (headlines,
// titles, figures) is its light weight set tight; reading text and UI the
// regular and medium weights. The variable font carries every weight in one
// self-hosted, preloaded file.
const sans = Geist({
  subsets: ["latin"],
  variable: "--font-sans-face",
  display: "swap",
});

// Data, labels and metadata: timestamps, facts, metrics, the agent replay.
const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: siteConfig.url ? new URL(siteConfig.url) : undefined,
  title: {
    default: siteConfig.title,
    template: `${subject.name} · %s`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  authors: [{ name: subject.name, url: siteConfig.url }],
  creator: subject.name,
  openGraph: { ...ogBase },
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
      className={`${sans.variable} ${mono.variable}`}
      style={rootVars}
    >
      <head>
        <BootRecovery />
      </head>
      <body>
        {/* The aura: slow light behind every page. A WebGL shader over CSS
            fields (which stay when WebGL2 is unavailable). */}
        <div className="aura" aria-hidden="true">
          <span className="aura-light aura-warm" />
          <span className="aura-light aura-cool" />
          <span className="aura-light aura-ember" />
          <AuraCanvas />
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
