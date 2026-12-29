"use client";

import { type CSSProperties, useEffect, useState } from "react";

const SHOW_MS = 2400;

/**
 * Shows one word at a time: the old one rolls up and blurs out, the next rolls in from below.
 * Hidden from screen readers, so give them the full text nearby.
 */
export function RotatingWord({ words, paused }: { words: string[]; paused: boolean }) {
  const [active, setActive] = useState(0);
  const previous = (active + words.length - 1) % words.length;

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setActive((index) => (index + 1) % words.length), SHOW_MS);
    return () => clearInterval(timer);
  }, [paused, words.length]);

  return (
    <span aria-hidden className="rotator">
      {words.map((word, index) => (
        <span
          key={word}
          data-state={index === active ? "in" : index === previous ? "out" : "next"}
        >
          {[...word].map((letter, position) => (
            <span key={position} style={{ "--letter": position } as CSSProperties}>
              {letter}
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}
