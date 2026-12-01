import { hex } from "@/lib/color-tokens";

/** The site mark for favicons: initials plus the accent dot (next/og JSX). */
export function Mark({ size: s }: { size: number }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        background: hex("bg"),
        color: hex("fg"),
        borderRadius: s * 0.22,
        fontSize: s * 0.5,
        fontWeight: 700,
        letterSpacing: -s * 0.03,
      }}
    >
      YB
      <div
        style={{
          position: "absolute",
          right: s * 0.14,
          bottom: s * 0.14,
          width: s * 0.14,
          height: s * 0.14,
          borderRadius: s,
          background: hex("accent"),
        }}
      />
    </div>
  );
}
