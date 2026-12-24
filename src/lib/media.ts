import "server-only";
import type { StaticImageData } from "next/image";

/**
 * Images are named in the content by their public path ("/media/…"). Shown
 * from there, browsers check every one again on each visit; imported, the file
 * gets its content's hash in its URL and is kept for a year (and a replaced
 * image is a new URL). This imports them all, so the content stays plain paths.
 */
const images = require.context("../../public/media", true, /\.(jpg|png|webp)$/);

/** The hashed URL of a "/media/…" image, for next/image's `src`. */
export function hashedSrc(path: string): string {
  const file = images(path.replace("/media/", "./")) as {
    default: StaticImageData;
  };
  return file.default.src;
}
