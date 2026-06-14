import { Archivo, Spline_Sans_Mono } from "next/font/google";

// Display + body. Archivo is a precise grotesque with a genuine width axis
// (wdth 62–125) alongside weight — the raw material for the signature: a
// wordmark that sets its own width to the viewport and breathes with scroll
// velocity. `axes: ["wdth"]` ships the extra axis so font-variation-settings
// can drive it live. Deliberately NOT an editorial display serif.
export const archivo = Archivo({
  subsets: ["latin"],
  display: "swap",
  axes: ["wdth"],
  variable: "--font-archivo",
});

// The "system output" voice — used only where the content genuinely is a
// reading off the machine: the live frame-time readout, project specs, the
// colophon. Never as decorative eyebrows.
export const splineMono = Spline_Sans_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-spline-mono",
});
