import { projects } from "@/lib/content";
import { WorkFilter } from "./WorkFilter";

export function Work() {
  return (
    <section id="work" className="section shell" aria-labelledby="work-h">
      <div className="section-head" data-reveal>
        <p className="kicker">Selected work · 2024</p>
        <h2 id="work-h" className="section-title">
          A few projects I&apos;ve built end to end.
        </h2>
      </div>
      <WorkFilter projects={projects} />
    </section>
  );
}
