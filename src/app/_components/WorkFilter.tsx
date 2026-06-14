"use client";

/**
 * A client island over the server-rendered work list. Rows are always mounted
 * (so the reveal observer keeps them, and no-JS shows everything) — the filter
 * only toggles each row's native `hidden`. A query that matches nothing renders
 * the real empty state. This is how the empty state is reached in normal use.
 */

import { useId, useState } from "react";
import type { Project } from "@/lib/content";

export function WorkFilter({ projects }: { projects: Project[] }) {
  const [q, setQ] = useState("");
  const inputId = useId();
  const query = q.trim().toLowerCase();

  const matches = (p: Project) =>
    query === "" ||
    [p.name, p.domain, p.role, ...p.stack]
      .join(" ")
      .toLowerCase()
      .includes(query);

  const visibleCount = projects.filter(matches).length;
  const empty = visibleCount === 0;

  return (
    <>
      <div className="filter" data-reveal>
        <label htmlFor={inputId} className="kicker">
          Filter
        </label>
        <input
          id={inputId}
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="next.js · ai · typescript …"
          autoComplete="off"
          spellCheck={false}
          aria-describedby={`${inputId}-count`}
        />
        <span
          id={`${inputId}-count`}
          className="filter-count mono"
          aria-live="polite"
        >
          {visibleCount} / {projects.length}
        </span>
      </div>

      <ol id="work-list" className="work-list">
        {projects.map((p, i) => (
          <li
            key={p.slug}
            id={p.slug}
            className="work-row"
            data-reveal
            data-project={p.slug}
            hidden={!matches(p)}
          >
            <span className="work-index" aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="work-head">
              <a
                className="work-link"
                href={p.live ?? p.repo}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="work-title" data-cursor-grow>
                  {p.name}
                </span>
              </a>
              <div className="work-meta">
                <span>{p.year}</span>
                <span className="dot" aria-hidden="true">
                  ·
                </span>
                <span>{p.role}</span>
                <span className="dot" aria-hidden="true">
                  ·
                </span>
                <span>{p.domain}</span>
              </div>
            </div>
            <div className="work-body">
              <p>{p.summary}</p>
              <p className="work-stack mono">{p.stack.join("  ·  ")}</p>
              <p className="work-metric">{p.metric}</p>
              <p className="work-links">
                {p.live ? (
                  <a
                    className="work-out"
                    href={p.live}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Live <span aria-hidden="true">↗</span>
                  </a>
                ) : null}
                <a
                  className="work-out"
                  href={p.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Code <span aria-hidden="true">↗</span>
                </a>
              </p>
            </div>
          </li>
        ))}
      </ol>

      <div className="work-empty" hidden={!empty} aria-live="polite">
        <p className="mono">No project matches “{q}”.</p>
        <button
          type="button"
          className="link-underline"
          onClick={() => setQ("")}
        >
          Clear the filter
        </button>
      </div>
    </>
  );
}
