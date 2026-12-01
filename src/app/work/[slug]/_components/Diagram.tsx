import { Rich } from "@/components/Rich";
import type { CaseStudy } from "@/lib/case-studies";

const KIND_LABEL = {
  input: "Input",
  model: "Model",
  code: "Code",
  human: "Human",
  output: "Output",
} as const;

/**
 * The one architecture diagram: the main flow as numbered steps (a row on
 * wide screens, a column on phones) with side paths hanging off the step they
 * branch from. Plain HTML, so it's readable by screen readers as an ordered list.
 */
export function Diagram({ arch }: { arch: CaseStudy["architecture"] }) {
  return (
    <figure className="diagram">
      {/* A row on wide screens only while the steps stay readable (≤ 7). */}
      <ol
        className="diagram-flow"
        data-layout={arch.steps.length <= 7 ? "row" : "column"}
      >
        {arch.steps.map((step, i) => {
          const branches = arch.sidePaths.filter((p) => p.from === step.label);
          return (
            <li key={step.label} className="diagram-step" data-kind={step.kind}>
              <span className="diagram-kind">
                {String(i + 1).padStart(2, "0")} · {KIND_LABEL[step.kind]}
              </span>
              <span className="diagram-label">{step.label}</span>
              <span className="diagram-detail">
                <Rich text={step.detail} />
              </span>
              {branches.map((b) => (
                <span key={b.to} className="diagram-branch">
                  <span aria-hidden="true">↳ </span>
                  <Rich text={b.to} />
                </span>
              ))}
            </li>
          );
        })}
      </ol>
      <figcaption>{arch.diagramTitle}</figcaption>
    </figure>
  );
}
