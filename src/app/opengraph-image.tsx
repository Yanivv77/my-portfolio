import { ImageResponse } from "next/og";

import { siteConfig } from "@/lib/site";

export const alt = `${siteConfig.name} — ${siteConfig.role}`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

// The social card echoes the site: a soft plum field, an edge-aligned
// wordmark, a lavender accent. Code-drawn, on-brand — the seam extends to share.
export default function Image() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "0 90px",
        background: "linear-gradient(135deg, #1c1924 0%, #2a2030 100%)",
        color: "#efeaf0",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          fontSize: 24,
          letterSpacing: 4,
          color: "#b3a6e0",
          fontWeight: 600,
        }}
      >
        <div style={{ width: 12, height: 12, background: "#b3a6e0" }} />
        SYSTEMS ENGINEER
      </div>
      <div
        style={{
          fontSize: 230,
          fontWeight: 800,
          letterSpacing: -8,
          lineHeight: 1,
          marginTop: 8,
        }}
      >
        YANIV
      </div>
      <div
        style={{
          fontSize: 34,
          lineHeight: 1.35,
          color: "#a5a5aa",
          maxWidth: 880,
          marginTop: 24,
        }}
      >
        The load-bearing parts of systems — sync engines, schedulers, query
        layers. The substrate that has to be correct and fast.
      </div>
    </div>,
    size,
  );
}
