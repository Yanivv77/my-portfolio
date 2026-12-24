import Image from "next/image";

import type { Visual as VisualData } from "@/lib/case-studies/schema";
import { hashedSrc } from "@/lib/media";
import { showTodos } from "@/lib/todo";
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
    // Not shown to visitors: the figure around it collapses (globals.css).
    if (!showTodos) return <span className="todo-gap" data-whole="" hidden />;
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
        src={hashedSrc(visual.src)}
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
