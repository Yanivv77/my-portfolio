import type { SignatureKind } from "@/lib/projects";

/**
 * One bespoke, code-drawn mark per project — the only "image" each project
 * gets (the work is invisible infrastructure; a faked screenshot would be the
 * lie). Each is a visual metaphor for the system it stands for. Decorative,
 * aria-hidden; the project's real meaning lives in its words.
 */
export function ProjectSignature({ kind }: { kind: SignatureKind }) {
  return (
    <svg
      className="psig"
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      role="presentation"
    >
      {kind === "iris" && <Iris />}
      {kind === "dither" && <Dither />}
      {kind === "lattice" && <Lattice />}
      {kind === "wave" && <Wave />}
    </svg>
  );
}

/* Aperture — a diaphragm of blades opening on a centre. */
function Iris() {
  const cx = 60;
  const cy = 60;
  const R = 46;
  const blades = 7;
  const lines = Array.from({ length: blades }, (_, i) => {
    const a = (i / blades) * Math.PI * 2;
    const a2 = a + (Math.PI * 2) / blades;
    return {
      x1: cx + Math.cos(a) * R,
      y1: cy + Math.sin(a) * R,
      x2: cx + Math.cos(a2) * 18,
      y2: cy + Math.sin(a2) * 18,
    };
  });
  return (
    <g className="psig-stroke" strokeWidth={1}>
      <circle cx={cx} cy={cy} r={R} />
      {lines.map((l, i) => (
        <line key={i} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} />
      ))}
      <circle
        className="psig-accent"
        cx={cx}
        cy={cy}
        r={12}
        strokeWidth={1.5}
      />
    </g>
  );
}

/* Halftone — a field of dots ramping dense-to-sparse, like a print screen. */
function Dither() {
  const cols = 9;
  const rows = 9;
  const dots: { x: number; y: number; r: number; accent: boolean }[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const t = c / (cols - 1);
      const radius = 5.4 * (1 - t) + 0.6;
      dots.push({
        x: 12 + c * 12,
        y: 12 + r * 12,
        r: radius,
        accent: c === 0 && r === rows - 1,
      });
    }
  }
  return (
    <g>
      {dots.map((d, i) => (
        <circle
          key={i}
          className={d.accent ? "psig-accent-fill" : "psig-fill"}
          cx={d.x}
          cy={d.y}
          r={d.r}
        />
      ))}
    </g>
  );
}

/* Lattice — nodes across a fleet, one causal path lit. */
function Lattice() {
  const n = 4;
  const gap = 26;
  const off = 21;
  const pos = (r: number, c: number) => ({
    x: off + c * gap,
    y: off + r * gap,
  });
  const nodes: { x: number; y: number; on: boolean }[] = [];
  const edges: [{ x: number; y: number }, { x: number; y: number }][] = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      nodes.push({ ...pos(r, c), on: r === c }); // diagonal = the causal path
      if (c < n - 1) edges.push([pos(r, c), pos(r, c + 1)]);
      if (r < n - 1) edges.push([pos(r, c), pos(r + 1, c)]);
    }
  }
  const path = [pos(0, 0), pos(1, 1), pos(2, 2), pos(3, 3)];
  return (
    <g>
      <g className="psig-stroke" strokeWidth={0.75} opacity={0.85}>
        {edges.map(([a, b], i) => (
          <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
        ))}
      </g>
      <g className="psig-accent" strokeWidth={1.5} fill="none">
        <polyline points={path.map((p) => `${p.x},${p.y}`).join(" ")} />
      </g>
      {nodes.map((nd, i) => (
        <circle
          key={i}
          className={nd.on ? "psig-accent-fill" : "psig-fill"}
          cx={nd.x}
          cy={nd.y}
          r={nd.on ? 2.6 : 1.8}
        />
      ))}
    </g>
  );
}

/* Wave — layered timing lines, one in time. */
function Wave() {
  const layers = 5;
  const build = (amp: number, phase: number, yMid: number) => {
    const pts: string[] = [];
    for (let x = 6; x <= 114; x += 3) {
      const y = yMid + Math.sin((x / 114) * Math.PI * 4 + phase) * amp;
      pts.push(`${x},${y.toFixed(1)}`);
    }
    return pts.join(" ");
  };
  return (
    <g fill="none">
      {Array.from({ length: layers }, (_, i) => {
        const accent = i === 2;
        return (
          <polyline
            key={i}
            className={accent ? "psig-accent" : "psig-stroke"}
            strokeWidth={accent ? 1.6 : 0.75}
            opacity={accent ? 1 : 0.5 + i * 0.06}
            points={build(6 + i * 3.5, i * 0.7, 60)}
          />
        );
      })}
    </g>
  );
}
