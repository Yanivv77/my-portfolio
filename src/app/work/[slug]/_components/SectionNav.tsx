import { SectionNavSpy } from "./SectionNavSpy";

/** In-page links to the case study's sections, by their heading ids. */
const SECTIONS = [
  { id: "s-problem", label: "Problem" },
  { id: "s-before", label: "Before" },
  { id: "s-architecture", label: "Architecture" },
  { id: "s-result", label: "Result" },
  { id: "s-impact", label: "Impact" },
  { id: "s-failure-modes", label: "Failure modes" },
  { id: "s-learnings", label: "Learnings" },
] as const;

/**
 * A sticky bar of plain anchor links, rendered on the server so it works with
 * no JS (Lenis smooth-scrolls anchors when it's running). The spy only marks
 * the section currently in view.
 */
export function SectionNav() {
  return (
    <nav aria-label="On this page" className="section-nav">
      <ol className="shell section-nav-list">
        {SECTIONS.map((s) => (
          <li key={s.id}>
            <a href={`#${s.id}`}>{s.label}</a>
          </li>
        ))}
      </ol>
      <SectionNavSpy ids={SECTIONS.map((s) => s.id)} />
    </nav>
  );
}
