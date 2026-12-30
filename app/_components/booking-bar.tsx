"use client";

import { useEffect, useRef } from "react";
import { useMotionPaused } from "../_lib/motion";
import { BOOKING_NOTICE, BOOKING_URL } from "../_lib/site";
import { ActionLink } from "./action-link";

// A 9px square with an open middle and a notch in each side.
const SQUARE = [
  ".xxx.xxx.",
  "xxxxxxxxx",
  "xxxxxxxxx",
  "xxx...xxx",
  ".xx...xx.",
  "xxx...xxx",
  "xxxxxxxxx",
  "xxxxxxxxx",
  ".xxx.xxx.",
];
const SIZE = SQUARE.length;
const PITCH = 14;
const DIM = 0.12;

type Square = { x: number; fade: number; light: number; next: number };

function pickLight() {
  return Math.random() < 0.3 ? 0.35 + Math.random() * 0.65 : DIM;
}

function screenRatio() {
  return Math.min(window.devicePixelRatio || 1, 3);
}

/** Squares run outwards from both sides of the text and fade to nothing at the ends. */
function buildSquares(width: number, textLeft: number, textRight: number): Square[] {
  const gap = width < 640 ? 24 : 50;
  const room = Math.min(textLeft, width - textRight) - gap;
  const count = Math.max(0, Math.floor(room / PITCH));

  return Array.from({ length: count }, (_, i) => [
    textLeft - gap - SIZE - i * PITCH,
    textRight + gap + i * PITCH,
  ])
    .flatMap((pair, i) => pair.map((x) => ({ x, fade: 1 - i / count })))
    .map((square) => ({ ...square, light: pickLight(), next: Math.random() * 6 }));
}

/** The slim line above the menu: a short invitation, between two rows of blinking squares. */
export function BookingBar() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const paused = useMotionPaused();
  const pausedRef = useRef(paused);
  const refresh = useRef<(() => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const text = textRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !text || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let squares: Square[] = [];
    let ratio = 1;
    let frame = 0;
    let last = 0;
    let seconds = 0;
    let visible = true;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const top = Math.round((canvas.height - SIZE * ratio) / 2);
      // Sharp screens show each square as fine dots; others need solid pixels to stay crisp.
      const dot = ratio >= 2 ? Math.round(ratio / 2) : Math.ceil(ratio);

      for (const { x, fade, light } of squares) {
        ctx.fillStyle = `rgb(250 250 250 / ${(light * fade).toFixed(3)})`;
        const left = Math.round(x * ratio);
        // One path per square, so overlapping pixels never get brighter.
        ctx.beginPath();
        SQUARE.forEach((row, r) => {
          for (let c = 0; c < SIZE; c++) {
            if (row[c] === "x") {
              ctx.rect(left + Math.floor(c * ratio), top + Math.floor(r * ratio), dot, dot);
            }
          }
        });
        ctx.fill();
      }
    };

    const tick = (now: number) => {
      // The window may have moved to a sharper or softer screen.
      if (screenRatio() !== ratio) return resize();
      frame = requestAnimationFrame(tick);
      const step = Math.min((now - last) / 1000, 0.1);
      last = now;
      seconds += step;

      let changed = false;
      for (const square of squares) {
        if (seconds < square.next) continue;
        square.light = pickLight();
        square.next = seconds + 0.8 + Math.random() * 5.4;
        changed = true;
      }
      if (changed) draw();
    };

    const start = () => {
      cancelAnimationFrame(frame);
      if (reduced.matches || pausedRef.current || !visible) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const resize = () => {
      const box = canvas.getBoundingClientRect();
      const label = text.getBoundingClientRect();
      ratio = screenRatio();
      canvas.width = Math.round(box.width * ratio);
      canvas.height = Math.round(box.height * ratio);
      squares = buildSquares(box.width, label.left - box.left, label.right - box.left);
      // Next changes are timed from now, because the squares are new.
      seconds = 0;
      draw();
      start();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    observer.observe(text);
    // Rest while the bar is scrolled away.
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    visibility.observe(canvas);
    reduced.addEventListener("change", start);
    // Zooming can change the sharpness without changing the bar's size.
    window.addEventListener("resize", resize);
    refresh.current = start;

    return () => {
      cancelAnimationFrame(frame);
      refresh.current = null;
      observer.disconnect();
      visibility.disconnect();
      reduced.removeEventListener("change", start);
      window.removeEventListener("resize", resize);
    };
  }, []);

  useEffect(() => {
    pausedRef.current = paused;
    refresh.current?.();
  }, [paused]);

  return (
    <div className="h-(--bar-height) border-b border-control bg-page px-4 sm:px-5">
      <div className="relative mx-auto flex h-full max-w-frame items-center justify-center">
        <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 size-full" />
        <ActionLink
          href={BOOKING_URL}
          className="relative flex h-full items-center px-2 text-xs font-medium tracking-[-0.025em] whitespace-nowrap text-white focus-visible:-outline-offset-2"
        >
          <span ref={textRef}>
            <span className="underline decoration-mark underline-offset-3">{BOOKING_NOTICE.link}</span>{" "}
            {BOOKING_NOTICE.rest}
          </span>
        </ActionLink>
      </div>
    </div>
  );
}
