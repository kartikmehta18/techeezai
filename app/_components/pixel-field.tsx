"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import { hash } from "../_lib/hash";

// The field is a grid lying on a tilted floor: i runs down to the right, j down to the left.
const CELLS = 28;
const COS = 0.866;
const FRAME_MS = 1000 / 30;

const DIM = "#151515";
const MID = "#494949";
const LIT = "#fafafa";

type Draw = (
  ctx: CanvasRenderingContext2D,
  cell: (i: number, j: number, color: string, size?: number) => void,
  seconds: number,
  width: number,
  height: number,
) => void;

// Distances are measured across the picture: 0 in the middle, 1 at the left and right corners.
const RIPPLE = { every: 3.4, wait: 0.85, from: 0.2, speed: 0.76, lead: 0.09, tail: 0.24 };
const CHIP = 6;

/** The pixels hold still until a ring leaves the middle; a new pattern is left behind it. */
const ripple: Draw = (ctx, cell, seconds, width, height) => {
  const time = seconds + RIPPLE.every - RIPPLE.wait;
  const round = Math.floor(time / RIPPLE.every);
  const ring = RIPPLE.from + (time % RIPPLE.every) * RIPPLE.speed;
  const middle = (CELLS - 1) / 2;

  for (let i = 0; i < CELLS; i++) {
    for (let j = 0; j < CELLS; j++) {
      const [u, v] = [i - middle, j - middle];
      if (Math.abs(u) < CHIP && Math.abs(v) < CHIP) continue;
      const far = Math.hypot(u, v) / (middle * Math.SQRT2);
      const behind = far < ring - RIPPLE.tail;
      const roll = hash(i + (behind ? round : round - 1) * 31, j);
      if (!behind && far < ring - RIPPLE.lead) cell(i, j, roll < 0.78 ? LIT : MID);
      else cell(i, j, roll < 0.14 ? LIT : roll < 0.37 ? MID : DIM);
    }
  }

  const fade = Math.min(1, (0.95 - ring) / 0.25);
  if (fade <= 0) return;
  ctx.globalAlpha = fade;
  ctx.strokeStyle = "#5c5c5c";
  ctx.lineWidth = Math.max(1, width / 330);
  ctx.beginPath();
  ctx.ellipse(width / 2, height / 2, (ring * width) / 2, (ring * height) / 2, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
};

const LANES = [3, 9, 15];
const BLOCKS = [0, 13, 24].flatMap((start, n) =>
  LANES.map((lane, k) => ({ lane, start: start + k * 5 + n * 2 })),
);
const LAP = 38;

/** Bright blocks travel along lanes, like people arriving. */
const traffic: Draw = (_, cell, seconds) => {
  for (let i = 0; i < CELLS; i++) {
    for (let j = 0; j < CELLS; j++) {
      const divider = j === 6 || j === 12 || j === 18;
      cell(i, j, divider ? DIM : hash(i, j) < 0.5 ? "#373737" : "#2d2d2d");
    }
  }
  for (const { lane, start } of BLOCKS) {
    const head = Math.floor((start + seconds * 8) % LAP) - 3;
    for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1], [-1, 0], [0, -1], [0, 1], [1, 0], [0, 0]]) {
      const i = head + a;
      if (i < 0 || i >= CELLS) continue;
      cell(i, lane + b, a && b ? "#8c8c8c" : a || b ? "#d8d8d8" : LIT, 0.95);
    }
  }
};

const KINDS = { ripple, traffic };

type Props = {
  kind: keyof typeof KINDS;
  running: boolean;
  className?: string;
  style?: CSSProperties;
};

/** A square of pixels seen from the corner. When it stops running it keeps its last picture. */
export function PixelField({ kind, running, className = "", style }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const seconds = useRef(0);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const draw = () => {
      const { width, height } = canvas;
      // The grid fills the picture from corner to corner.
      const step = width / (2 * COS * CELLS);
      const cell = (i: number, j: number, color: string, size = 0.64) => {
        const side = Math.max(1, Math.round(step * size));
        const x = width / 2 + (i - j) * COS * step;
        const y = height / 2 + ((i + j + 1 - CELLS) / 2) * step;
        ctx.fillStyle = color;
        // Whole pixels only, so every square has hard edges.
        ctx.fillRect(Math.round(x - side / 2), Math.round(y - side / 2), side, side);
      };
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, width, height);
      // Cuts the ring off at the edges of the square.
      const outline = new Path2D(
        `M0 ${height / 2}L${width / 2} 0L${width} ${height / 2}L${width / 2} ${height}Z`,
      );
      ctx.save();
      ctx.clip(outline);
      KINDS[kind](ctx, cell, seconds.current, width, height);
      ctx.restore();
    };

    const resize = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      draw();
    });
    resize.observe(canvas);

    if (!running || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return () => resize.disconnect();
    }

    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - last < FRAME_MS - 2) return;
      seconds.current += Math.min((now - last) / 1000, 0.1);
      last = now;
      draw();
    };
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    visibility.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
    };
  }, [kind, running]);

  return <canvas ref={ref} aria-hidden className={className} style={style} />;
}
