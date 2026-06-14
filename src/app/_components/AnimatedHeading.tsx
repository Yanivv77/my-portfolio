"use client";

import {
  Fragment,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
} from "react";

type CharCell = { char: string; key: string; delay: number };
type WordCell = { key: string; isLast: boolean; chars: CharCell[] };
type LineCell = { key: string; words: WordCell[] };

/**
 * Character-by-character entrance heading. Each character is an inline-block span
 * that slides in from the left (opacity 0 / translateX(-18px) → 1 / 0) with a
 * staggered delay of (lineIndex * lineLength + charIndex) * charDelay, triggered
 * after `initialDelay`. Characters are grouped per word in a whitespace-nowrap
 * wrapper so wrapping lines break only between words. prefers-reduced-motion is
 * handled in CSS (the `.anim-char` rule forces it visible, no transform). Keys
 * derive from each character's absolute offset in the text, so they're stable.
 */
export function AnimatedHeading({
  text,
  className = "",
  style,
  charDelay = 30,
  initialDelay = 200,
}: {
  text: string;
  className?: string;
  style?: CSSProperties;
  charDelay?: number;
  initialDelay?: number;
}) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShown(true), initialDelay);
    return () => clearTimeout(timer);
  }, [initialDelay]);

  const lines = useMemo<LineCell[]>(() => {
    const linesArr = text.split("\n");
    const lineStart = (i: number) =>
      linesArr.slice(0, i).reduce((sum, l) => sum + l.length + 1, 0);

    return linesArr.map((line, lineIndex) => {
      const start = lineStart(lineIndex);
      const lineLength = line.length;
      const wordStrings = line.split(" ");
      const wordStart = (wi: number) =>
        wordStrings.slice(0, wi).reduce((sum, w) => sum + w.length + 1, 0);

      const words: WordCell[] = wordStrings.map((word, wordIndex) => {
        const ws = wordStart(wordIndex);
        const isLast = wordIndex === wordStrings.length - 1;
        const chars: CharCell[] = word.split("").map((char, charIdx) => {
          const ci = ws + charIdx; // absolute char position within the line
          return {
            char,
            key: `x${start + ci}`,
            delay: lineIndex * lineLength * charDelay + ci * charDelay,
          };
        });
        return { key: `w${start + ws}`, isLast, chars };
      });

      return { key: `l${start}`, words };
    });
  }, [text, charDelay]);

  const charStyle = (delay: number): CSSProperties => ({
    display: "inline-block",
    opacity: shown ? 1 : 0,
    transform: shown ? "translateX(0)" : "translateX(-18px)",
    transition: "opacity 500ms ease, transform 500ms ease",
    transitionDelay: `${delay}ms`,
    willChange: "opacity, transform",
  });

  return (
    <h1 className={className} style={style}>
      {lines.map((line) => (
        <span key={line.key} style={{ display: "block" }}>
          {line.words.map((word) => (
            <Fragment key={word.key}>
              <span style={{ display: "inline-block", whiteSpace: "nowrap" }}>
                {word.chars.map((cell) => (
                  <span
                    key={cell.key}
                    className="anim-char"
                    style={charStyle(cell.delay)}
                  >
                    {cell.char}
                  </span>
                ))}
              </span>
              {word.isLast ? null : " "}
            </Fragment>
          ))}
        </span>
      ))}
    </h1>
  );
}
