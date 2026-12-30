"use client";

import { type CSSProperties, useEffect, useState } from "react";
import { useMotionPaused } from "../_lib/motion";
import { DotDisplay } from "./dot-display";
import { DotField } from "./dot-field";
import { DotIcon } from "./dot-icon";
import { MotionButton } from "./motion-button";
import { RollText } from "./roll-text";

const LINES = ["Bring one job.", "Leave with a plan."];

// Three equal parts of the call.
const PARTS = ["You show us the job", "We sketch the app", "We agree the next step"];
const PART_MINUTES = 10;
const MINUTES = PARTS.length * PART_MINUTES;
const MS_PER_MINUTE = 110;

// Dots on each minute's spoke, from the middle outwards: distance from the top edge, and size.
const SPOKE = [
  { top: 58, size: 4 },
  { top: 46, size: 5 },
  { top: 33, size: 6 },
  { top: 19, size: 7 },
];

function delay(seconds: number) {
  return { "--delay": `${seconds.toFixed(2)}s` } as CSSProperties;
}

/** A clock face with one spoke of dots per minute; the lit range is `from` up to `to`. */
function Dial({ from, to }: { from: number; to: number }) {
  return (
    <div aria-hidden className="relative size-[260px] shrink-0 sm:size-[320px]">
      <svg viewBox="0 0 320 320" className="size-full" fill="currentColor">
        {Array.from({ length: MINUTES }, (_, minute) => (
          <g key={minute} transform={`rotate(${((minute + 0.5) * 360) / MINUTES} 160 160)`}>
            {SPOKE.map(({ top, size }, index) => (
              <rect
                key={top}
                x={160 - size / 2}
                y={top - size / 2}
                width={size}
                height={size}
                rx="1"
                className="transition-opacity duration-300 motion-reduce:transition-none"
                style={{
                  opacity: minute >= from && minute < to ? 1 : 0.14,
                  transitionDelay: `${index * 40}ms`,
                }}
              />
            ))}
          </g>
        ))}
      </svg>
      <DotDisplay picture={to} className="absolute inset-[29%] size-[42%]" />
    </div>
  );
}

/** What happens in the call: the dial counts through it once, then follows the pointer. */
export function ReviewIntro() {
  const paused = useMotionPaused();
  const [minute, setMinute] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  useEffect(() => {
    const still = paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let start: number | undefined;
    let frame = requestAnimationFrame(function tick(now) {
      start ??= now;
      const next = still ? MINUTES : Math.min(MINUTES, Math.floor((now - start) / MS_PER_MINUTE));
      setMinute(next);
      if (next < MINUTES) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [paused]);

  const counting = minute < MINUTES;
  const active = picked ?? (counting ? Math.floor(minute / PART_MINUTES) : null);

  return (
    <section className="font-medium">
      <div className="relative overflow-clip">
        <DotField paused={paused} />
        <div
          data-dots-clear
          className="relative mx-auto flex w-full max-w-[1000px] flex-col items-center gap-10 px-4 pt-12 pb-16 md:flex-row md:justify-between md:gap-8 md:px-8 md:py-14"
        >
          <div className="flex flex-col items-center text-center md:items-start md:text-left">
            <h1 className="text-[clamp(2.25rem,1.3rem+3.6vw,4.25rem)] leading-[1.08] tracking-[-0.055em]">
              {LINES.map((line, row) => (
                <span key={line} className="block">
                  {line.split(" ").map((word, index) => (
                    <span key={index}>
                      <span className="reveal" style={delay(row * 0.25 + index * 0.05)}>
                        {word}
                      </span>{" "}
                    </span>
                  ))}
                </span>
              ))}
            </h1>
            <p
              className="reveal-block mt-5 max-w-[25rem] text-[17px] leading-[1.55] tracking-[-0.03em] text-balance text-muted sm:text-lg"
              style={delay(0.45)}
            >
              A free 30-minute video call about the work that slows you down.
            </p>
            <a
              href="#pick-a-time"
              className="reveal-block mt-8 flex h-[52px] items-center justify-center gap-3 rounded-full bg-ink px-6 tracking-[-0.03em] text-page transition-colors hover:bg-ink-dim"
              style={delay(0.6)}
            >
              <RollText>Pick a time</RollText>
              <DotIcon glyph="down" className="size-3" />
            </a>
          </div>
          <Dial
            from={picked === null ? 0 : picked * PART_MINUTES}
            to={picked === null ? minute : (picked + 1) * PART_MINUTES}
          />
        </div>
        <MotionButton />
      </div>

      <ol
        className="grid border-t border-line bg-page md:grid-cols-3"
        onPointerLeave={() => setPicked(null)}
      >
        {PARTS.map((part, index) => (
          <li
            key={part}
            onPointerEnter={() => setPicked(index)}
            className={`flex items-baseline gap-4 border-line px-5 py-5 transition-colors duration-300 not-last:border-b md:flex-col md:gap-1 md:py-6 md:not-last:border-r md:not-last:border-b-0 ${
              active === index ? "bg-control" : ""
            }`}
          >
            <span className="shrink-0 text-[15px] tracking-[-0.02em] text-muted tabular-nums max-md:w-[5.5rem]">
              {index * PART_MINUTES}–{(index + 1) * PART_MINUTES} min
            </span>
            <span className="text-[17px] tracking-[-0.03em]">{part}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
