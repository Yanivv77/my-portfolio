import Link from "next/link";

import { Rich } from "@/components/Rich";
import { formatStamp, getScoutTrace } from "@/lib/traces";
import { AgentTraceReplay } from "./AgentTraceReplay";

/**
 * The hero's one bold element: a recorded Scout run, shown as a streaming
 * trace that ends in a ranked result. Rendered here in its final state;
 * AgentTraceReplay replays it when motion is allowed.
 */
export function AgentTrace() {
  const trace = getScoutTrace();
  return (
    <AgentTraceReplay label="Recorded Scout run. Hover or focus to pause.">
      <div className="trace-head">
        <span className="trace-title">
          Scout <span className="trace-sep">/</span>{" "}
          <span className="trace-run">
            <Rich text={trace.run.label} />
          </span>
        </span>
        <span className="trace-status" data-trace-status="">
          Recorded run
        </span>
      </div>

      <ol className="trace-lines">
        {trace.events.map((e, i) => (
          <li
            key={i}
            className="trace-line"
            data-line=""
            data-kind={e.kind}
            data-t={e.t ?? undefined}
          >
            <span className="trace-time">{formatStamp(e.t)}</span>
            <span className="trace-kind">{e.kind}</span>
            <span className="trace-text">
              <Rich text={e.text} />
            </span>
          </li>
        ))}
      </ol>

      <div className="trace-result" data-result="">
        <p className="trace-result-head">Ranked</p>
        <ol>
          {trace.result.map((r) => (
            <li key={r.rank}>
              <span className="trace-rank">{r.rank}</span>
              <span className="trace-role">
                <Rich text={r.title} />
              </span>
              <span className="trace-reason">
                <Rich text={r.reason} />
              </span>
            </li>
          ))}
        </ol>
      </div>

      <figcaption className="trace-caption">
        <Link href="/work/scout">How Scout works →</Link>
      </figcaption>
    </AgentTraceReplay>
  );
}
