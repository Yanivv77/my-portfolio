import { ImageResponse } from "next/og";

import { siteConfig } from "@/lib/site";

export const alt = siteConfig.name;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 24,
        background: "#0a0a0a",
        color: "#ededed",
      }}
    >
      <div style={{ fontSize: 96, fontWeight: 600, letterSpacing: -2 }}>
        Yaniv
      </div>
      <div style={{ fontSize: 36, color: "#a1a1aa" }}>
        {siteConfig.description}
      </div>
    </div>,
    size,
  );
}
