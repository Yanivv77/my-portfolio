import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";

import { ImageResponse } from "next/og";

import { hex } from "@/lib/color-tokens";

export const ogSize = { width: 1200, height: 630 };

/** Read a /public image into a data URI the OG renderer can embed. */
export async function publicImageDataUri(src: string): Promise<string> {
  const file = await readFile(path.join(process.cwd(), "public", src));
  const ext = path.extname(src).slice(1).toLowerCase();
  const mime = ext === "jpg" ? "jpeg" : ext;
  return `data:image/${mime};base64,${file.toString("base64")}`;
}

/**
 * Shared social preview card. With `image`, the card shows the work itself
 * (a screenshot under the text, framed like a browser window), because a link
 * preview is often the first thing a recruiter sees of the work.
 */
export function ogCard({
  kicker,
  title,
  line,
  image,
}: {
  kicker: string;
  title: string;
  line: string;
  image?: string;
}) {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: hex("bg"),
        color: hex("fg"),
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          width: image ? 620 : 1200,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            fontSize: 26,
            color: hex("accent"),
          }}
        >
          <div
            style={{
              width: 18,
              height: 18,
              borderRadius: 9,
              background: hex("accent"),
            }}
          />
          {kicker}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: image ? 68 : title.length > 40 ? 76 : 104,
            fontWeight: 500,
            lineHeight: 1.04,
            letterSpacing: -2,
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontSize: image ? 26 : 30,
            color: hex("fg-muted"),
            lineHeight: 1.35,
          }}
        >
          {line}
        </div>
      </div>
      {image ? (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            width: 580,
            paddingRight: 0,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              width: 720,
              borderRadius: 14,
              overflow: "hidden",
              border: `1px solid ${hex("bg-sunk")}`,
              background: hex("bg-raise"),
            }}
          >
            <div
              style={{
                display: "flex",
                gap: 8,
                padding: "12px 16px",
                borderBottom: `1px solid ${hex("bg-sunk")}`,
              }}
            >
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: 6,
                    background: hex("fg-dim"),
                  }}
                />
              ))}
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element -- rendered by next/og, not the browser */}
            <img src={image} width={720} height={405} alt="" />
          </div>
        </div>
      ) : null}
    </div>,
    ogSize,
  );
}
