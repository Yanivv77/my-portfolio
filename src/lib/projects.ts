// Mock content — invented but committed to as if real. Every visual choice on
// the page traces back to these. Real entries swap in later; the shape holds.

export type Metric = {
  /** numeric target, for the count-up at the seam */
  to: number;
  decimals?: number;
  prefix?: string;
  unit: string;
  label: string;
};

/** Picks which bespoke, code-drawn signature renders for the project. */
export type SignatureKind = "iris" | "dither" | "lattice" | "wave";

export type Project = {
  slug: string;
  index: number;
  name: string;
  year: number;
  role: string;
  domain: string;
  /** one true-feeling line — the thesis of the work */
  thesis: string;
  stack: string[];
  metric: Metric;
  signature: SignatureKind;
};

export const projects: Project[] = [
  {
    slug: "aperture",
    index: 1,
    name: "Aperture",
    year: 2025,
    role: "Founding Engineer",
    domain: "Observability runtime",
    thesis:
      "See the system while it runs. A query engine for live event streams, answering in under a millisecond.",
    stack: ["Rust", "Apache Arrow", "DataFusion", "gRPC"],
    metric: { to: 0.8, decimals: 1, unit: "ms", label: "p99 query" },
    signature: "iris",
  },
  {
    slug: "halftone",
    index: 2,
    name: "Halftone",
    year: 2024,
    role: "Creator",
    domain: "Local-first sync engine",
    thesis:
      "Conflict-free state that survives the network. Collaboration with no server in the loop.",
    stack: ["Rust", "WebAssembly", "TypeScript", "CRDTs"],
    metric: { to: 0, unit: "conflicts", label: "by construction" },
    signature: "dither",
  },
  {
    slug: "tempo",
    index: 3,
    name: "Tempo",
    year: 2023,
    role: "Lead Engineer",
    domain: "Distributed scheduler",
    thesis:
      "Cron, if cron understood causality. Deterministic jobs ordered across a fleet of machines.",
    stack: ["Go", "Raft", "etcd", "gRPC"],
    metric: { to: 1, unit: "× exactly", label: "delivery guarantee" },
    signature: "lattice",
  },
  {
    slug: "cadence",
    index: 4,
    name: "Cadence",
    year: 2022,
    role: "Solo build",
    domain: "Real-time sequencer",
    thesis:
      "Latency you can feel, removed. A collaborative sequencer that stays in time inside the browser.",
    stack: ["Web Audio", "WebAssembly", "WebRTC", "TypeScript"],
    metric: { to: 5, prefix: "<", unit: "ms", label: "scheduling jitter" },
    signature: "wave",
  },
];
