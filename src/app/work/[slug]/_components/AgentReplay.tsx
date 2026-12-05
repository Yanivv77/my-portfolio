import type { CSSProperties } from "react";

import { replayCases, type ReplayStep } from "../_lib/replay";
import { AgentReplayController } from "./AgentReplayController";

/**
 * Watch it decide (AI Customer Support case study, under the system diagram):
 * pick one of four test emails and see the pipeline handle it, step by step.
 * Server rendered complete: every run is in the HTML in its finished state
 * and the first one shows without JS. The controller switches runs and
 * replays the steps in sequence.
 */
export function AgentReplay() {
  return (
    <div className="replay" data-replay="">
      <h3 className="cs-subheading">Watch it decide</h3>
      <p className="replay-note">
        Four emails from the test set. Pick one to replay its expected decision;
        this is a replay, not a live model call.
      </p>

      <div className="replay-picker" role="group" aria-label="Test emails">
        {replayCases.map((c, i) => (
          <button
            key={c.id}
            type="button"
            className="replay-pick"
            data-case={c.id}
            aria-pressed={i === 0}
            aria-controls={`run-${c.id}`}
          >
            <span
              className="replay-pick-action"
              data-action={c.outcome.action}
              aria-hidden="true"
            />
            {c.label}
          </button>
        ))}
      </div>

      <div className="replay-stage">
        {replayCases.map((c, i) => (
          <article
            key={c.id}
            id={`run-${c.id}`}
            className="run"
            data-case={c.id}
            data-on={i === 0 ? "" : undefined}
            data-step="done"
            hidden={i !== 0}
            aria-label={`${c.label}: how it was handled`}
            style={{ "--steps": c.steps.length } as CSSProperties}
          >
            <div className="run-email" data-at="0">
              <p className="run-email-meta">
                <span
                  className="run-from"
                  dir={c.rtl ? "rtl" : undefined}
                  lang={c.rtl ? "he" : undefined}
                >
                  {c.from}
                </span>
                <span
                  className="run-subject"
                  dir={c.rtl ? "rtl" : undefined}
                  lang={c.rtl ? "he" : undefined}
                >
                  {c.subject}
                </span>
              </p>
              <p
                className="run-body"
                dir={c.rtl ? "rtl" : undefined}
                lang={c.rtl ? "he" : undefined}
              >
                {c.body}
              </p>
            </div>

            <ol className="run-steps">
              {c.steps.map((s, j) => (
                <Step key={j} step={s} at={j + 1} />
              ))}
            </ol>

            <div
              className="run-outcome"
              data-action={c.outcome.action}
              data-at={c.steps.length + 1}
            >
              <p className="run-outcome-title">
                <span className="run-outcome-mark" aria-hidden="true" />
                {c.outcome.title}
              </p>
              <p className="run-outcome-detail">{c.outcome.detail}</p>
            </div>
          </article>
        ))}
        <p className="sr-only" aria-live="polite" data-replay-live="" />
      </div>

      <AgentReplayController />
    </div>
  );
}

function Step({ step, at }: { step: ReplayStep; at: number }) {
  return (
    <li className="run-step" data-kind={step.kind} data-at={at}>
      <span className="run-node" aria-hidden="true" />
      <p className="run-step-head">
        <span className="run-who">{step.who}</span>
        <span className="run-does">{step.does}</span>
      </p>
      {step.kind === "model" && step.fields ? (
        <dl className="run-fields">
          {step.fields.map((f) => (
            <div key={f.name} data-flag={f.flag ? "" : undefined}>
              <dt>{f.name}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {step.kind === "model" && step.note ? (
        <p className="run-note">{step.note}</p>
      ) : null}
      {step.kind === "code" ? (
        <p className="run-rule">
          rule <span>{step.rule}</span>
        </p>
      ) : null}
    </li>
  );
}
