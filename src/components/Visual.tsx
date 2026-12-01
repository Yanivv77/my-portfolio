import Image from "next/image";

import type { Visual as VisualData } from "@/lib/case-studies/schema";
import { Rich } from "./Rich";

/** A case-study image, or a clearly marked slot where one is still missing. */
export function Visual({
  visual,
  sizes,
  priority = false,
  className = "",
}: {
  visual: VisualData;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  if ("todo" in visual) {
    return (
      <div
        className={`visual visual-todo ${className}`}
        style={{ aspectRatio: visual.aspect }}
      >
        <p>
          <Rich text={visual.todo} />
        </p>
      </div>
    );
  }
  return (
    <div
      className={`visual ${className}`}
      style={{ aspectRatio: `${visual.width} / ${visual.height}` }}
    >
      <Image
        src={visual.src}
        width={visual.width}
        height={visual.height}
        alt={visual.alt}
        sizes={sizes}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
      />
    </div>
  );
}
