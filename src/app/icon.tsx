import { ImageResponse } from "next/og";

import { Mark } from "@/lib/mark";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

/** Favicon: the initials on the page color, with the signal-accent dot. */
export default function Icon() {
  return new ImageResponse(<Mark size={64} />, size);
}
