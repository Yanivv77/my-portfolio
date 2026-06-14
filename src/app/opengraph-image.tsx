import { ImageResponse } from "next/og";

import { subject } from "@/lib/content";

export const alt = `${subject.name} — ${subject.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 80px",
        background:
          "radial-gradient(120% 90% at 78% 12%, #3a2a16 0%, #0b1416 45%, #05090a 100%)",
        color: "#ece6db",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          fontSize: 26,
          letterSpacing: 8,
          textTransform: "uppercase",
          color: "#7c8584",
        }}
      >
        {`${subject.name} — ${subject.role}`}
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          fontSize: 96,
          fontWeight: 800,
          lineHeight: 1.04,
          letterSpacing: -3,
        }}
      >
        <span>Full-stack apps,</span>
        <div style={{ display: "flex" }}>
          <span style={{ color: "#e8a85c" }}>AI</span>
          <span>&nbsp;where it counts.</span>
        </div>
      </div>
      <div style={{ fontSize: 30, color: "#b7bdbb", maxWidth: 820 }}>
        React · Next.js · Node.js · Python · AI
      </div>
    </div>,
    size,
  );
}
