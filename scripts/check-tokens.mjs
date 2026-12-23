#!/usr/bin/env node
/**
 * Design-token gate. Fails when a raw color, spacing, radius, shadow,
 * font-size, duration or easing value appears outside the token files, and
 * when any text color pair in the palette misses WCAG AA (4.5:1).
 *
 * Token files (the only places raw values may live):
 *   src/styles/tokens.css, src/lib/color-tokens.ts, src/lib/motion-tokens.ts
 * Usage: pnpm lint:tokens
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

import { palette, srgb } from "../src/lib/color-tokens.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const TOKEN_FILES = new Set(
  [
    "src/styles/tokens.css",
    "src/lib/color-tokens.ts",
    "src/lib/motion-tokens.ts",
  ].map((f) => path.join(ROOT, f)),
);

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = path.join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const files = walk(path.join(ROOT, "src")).filter(
  (f) => /\.(css|tsx?)$/.test(f) && !TOKEN_FILES.has(f),
);

const SPACING_PROPS =
  /^(padding|margin|gap|row-gap|column-gap|inset|top|right|bottom|left|scroll-margin|scroll-padding)(-[a-z-]+)?$/;
const problems = [];

const stripVars = (v) => {
  // Remove var(...) groups, including nested parens inside the fallback.
  let out = "";
  let depth = 0;
  for (let i = 0; i < v.length; i++) {
    if (depth === 0 && v.startsWith("var(", i)) {
      depth = 1;
      i += 3;
      continue;
    }
    if (depth > 0) {
      if (v[i] === "(") depth++;
      else if (v[i] === ")") depth--;
      continue;
    }
    out += v[i];
  }
  return out;
};

for (const file of files) {
  const rel = path.relative(ROOT, file);
  const src = readFileSync(file, "utf8");
  const isCss = file.endsWith(".css");
  const lines = src.split("\n");
  lines.forEach((line, i) => {
    const at = `${rel}:${i + 1}`;
    const code = line.replace(/\/\*.*?\*\/|\/\/.*$/g, "");
    if (
      /#[0-9a-fA-F]{3,8}\b(?![\w-])|\b(rgba?|hsla?|oklch|oklab|lab|lch)\(/.test(
        code,
      ) &&
      !/^\s*import/.test(code)
    )
      problems.push(`${at}  raw color: ${line.trim()}`);
    if (!isCss) return;
    const decl = code.match(/^\s*([a-z-]+)\s*:\s*(.+?);?\s*$/);
    if (!decl || code.trim().startsWith("@")) return;
    const [, prop, rawVal] = decl;
    if (prop.startsWith("--")) return;
    const val = stripVars(rawVal);
    if (/cubic-bezier\(|\bease(-in|-out|-in-out)?\b/.test(val))
      problems.push(`${at}  raw easing: ${line.trim()}`);
    const dur = /(?<![\w.])(?!0m?s\b)\d*\.?\d+m?s\b/;
    if (
      /^(transition|animation)(-duration|-delay)?$/.test(prop) &&
      dur.test(val)
    )
      problems.push(`${at}  raw duration: ${line.trim()}`);
    const unit = /(?<![\w.-])-?\d*\.?\d+(px|rem)\b/;
    if ((SPACING_PROPS.test(prop) || prop === "font-size") && unit.test(val))
      problems.push(
        `${at}  raw ${prop === "font-size" ? "font-size" : "spacing"}: ${line.trim()}`,
      );
    if (/radius$/.test(prop) && /\d/.test(val.replace(/^\s*0\s*$/, "")))
      problems.push(`${at}  raw radius: ${line.trim()}`);
    if (prop === "box-shadow" && /\d*\.?\d+(px|rem)/.test(val))
      problems.push(`${at}  raw shadow: ${line.trim()}`);
  });
  // Multi-line values (transition lists etc.): check continuation lines too.
  if (isCss) {
    lines.forEach((line, i) => {
      // Continuation lines of a multi-line transition/animation list.
      if (!/^\s{4,}[a-z-]+ /.test(line)) return;
      const rest = stripVars(line);
      if (/(?<![\w.])(?!0m?s\b)\d*\.?\d+m?s\b/.test(rest))
        problems.push(`${rel}:${i + 1}  raw duration: ${line.trim()}`);
      if (/cubic-bezier\(|\bease(-in|-out|-in-out)?\b/.test(rest))
        problems.push(`${rel}:${i + 1}  raw easing: ${line.trim()}`);
    });
  }
}

// ---- contrast ----
const lum = (rgb) =>
  rgb
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((acc, c, i) => acc + c * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => {
  const [x, y] = [lum(srgb(palette[a])), lum(srgb(palette[b]))].sort(
    (p, q) => q - p,
  );
  return (x + 0.05) / (y + 0.05);
};
const TEXT_PAIRS = [
  ["fg", "bg"],
  ["fg-muted", "bg"],
  ["fg-dim", "bg"],
  ["fg", "bg-raise"],
  ["fg-muted", "bg-raise"],
  ["fg-dim", "bg-raise"],
  ["fg", "bg-sunk"],
  ["fg-muted", "bg-sunk"],
  ["fg-dim", "bg-sunk"],
  ["accent", "bg"],
  ["accent", "bg-raise"],
  ["accent", "bg-sunk"],
  ["accent-ink", "accent"],
  ["bg", "fg"],
  ["teal", "bg"],
  ["teal", "bg-raise"],
  ["todo-ink", "bg-raise"],
  ["on-scrim", "scrim"],
  ["fg", "world-estate"],
  ["fg-muted", "world-estate"],
  ["glow-estate", "world-estate"],
  ["fg", "world-idearank"],
  ["fg-muted", "world-idearank"],
  ["glow-idearank", "world-idearank"],
  ["fg", "world-form"],
  ["fg-muted", "world-form"],
  ["glow-form", "world-form"],
  ["fg", "world-support"],
  ["fg-muted", "world-support"],
  ["glow-support", "world-support"],
];
const contrast = TEXT_PAIRS.map(([f, b]) => ({ f, b, r: ratio(f, b) }));
for (const { f, b, r } of contrast)
  if (r < 4.5)
    problems.push(`contrast ${f} on ${b}: ${r.toFixed(2)}:1 (< 4.5)`);

if (process.argv.includes("--report"))
  console.log(
    contrast.map(({ f, b, r }) => `${f} on ${b}: ${r.toFixed(2)}:1`).join("\n"),
  );

if (problems.length) {
  console.error(
    `check-tokens: ${problems.length} problem(s)\n` + problems.join("\n"),
  );
  process.exit(1);
}
console.log(
  `check-tokens: ${files.length} files clean, ${contrast.length} contrast pairs ≥ 4.5:1`,
);
