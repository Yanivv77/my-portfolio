import Image from "next/image";

import { subject } from "@/lib/content";

/**
 * The portrait, used on Home and About: a circle inside a thin ring of warm
 * light (the same ring of light every case study scene has). The photo is
 * the 4%-zoomed square crop of the original circular portrait, so the CSS
 * circle never shows its white corners. The ring breathes slowly; static
 * under reduced motion.
 */
export function Portrait({
  className,
  sizes,
  preload = false,
}: {
  className?: string;
  sizes: string;
  preload?: boolean;
}) {
  return (
    // motion-id: portrait-ring
    <figure className={["portrait", className].filter(Boolean).join(" ")}>
      <div className="portrait-frame">
        <Image
          className="portrait-img"
          src="/media/me/portrait.jpg"
          alt={subject.name}
          width={1153}
          height={1153}
          sizes={sizes}
          quality={75}
          preload={preload}
        />
      </div>
      <span className="portrait-ring" aria-hidden="true" />
    </figure>
  );
}
