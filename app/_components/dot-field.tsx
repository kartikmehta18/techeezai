"use client";

import { useEffect, useRef } from "react";

const CELL = 8;
const DOT = 3;
const FRAME_MS = 1000 / 24;
const LEVELS = 24;
const PULSE_SECONDS = 8;
const POINTER_RADIUS = 130;

const SHADES = Array.from(
  { length: LEVELS + 1 },
  (_, i) => `rgb(250 250 250 / ${(i / LEVELS).toFixed(3)})`,
);

type Dot = { x: number; y: number; seed: number; rate: number; mask: number; dist: number };

// Stable pseudo-random value per cell, so resizing never reshuffles the field.
function hash(x: number, y: number) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function smoothstep(from: number, to: number, value: number) {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

function buildDots(width: number, height: number): Dot[] {
  const dots: Dot[] = [];
  const cx = width / 2;
  const cy = height / 2;
  // Keep an ellipse around the headline dark so the text stays easy to read.
  const rx = Math.min(width * 0.52, 520);
  const ry = Math.min(height * 0.36, 230);

  for (let y = CELL / 2; y < height; y += CELL) {
    for (let x = CELL / 2; x < width; x += CELL) {
      const ellipse = Math.hypot((x - cx) / rx, (y - cy) / ry);
      const mask = smoothstep(0.8, 1.5, ellipse) * (1 - smoothstep(height * 0.8, height, y));
      if (mask < 0.02) continue;
      dots.push({
        x,
        y,
        mask,
        seed: hash(x, y),
        rate: 0.4 + hash(y, x) * 1.2,
        dist: Math.hypot(x - cx, y - cy),
      });
    }
  }
  return dots;
}

export function DotField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: 0, y: 0, target: 0, strength: 0 };
    // Dots grouped by brightness, so each shade is set once per frame.
    const buckets: Dot[][] = SHADES.map(() => []);
    let dots: Dot[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;

    const draw = (seconds: number) => {
      ctx.clearRect(0, 0, width, height);
      const reach = Math.hypot(width, height) / 2 + 200;
      const pulse = ((seconds % PULSE_SECONDS) / PULSE_SECONDS) * reach;

      for (const bucket of buckets) bucket.length = 0;

      for (const dot of dots) {
        // Slow drifting clouds decide where the bright dots gather.
        const cloud =
          Math.sin(dot.x * 0.011 + seconds * 0.22) +
          Math.sin(dot.y * 0.016 - seconds * 0.17) +
          Math.sin((dot.x + dot.y) * 0.008 + seconds * 0.1);
        const twinkle = 0.5 + 0.5 * Math.sin(seconds * dot.rate + dot.seed * 40);

        let light = 0.09;
        if (dot.seed > 0.9 - cloud * 0.035) light += twinkle * twinkle * 0.9;
        else if (dot.seed > 0.62) light += twinkle * 0.14;

        if (!reduced.matches) {
          const ring = (dot.dist - pulse) / 46;
          light += Math.exp(-ring * ring) * 0.28 * (0.3 + dot.seed);
        }
        light *= dot.mask;

        if (pointer.strength > 0.01) {
          const d = Math.hypot(dot.x - pointer.x, dot.y - pointer.y) / POINTER_RADIUS;
          if (d < 1) {
            light += (1 - d) * (1 - d) * pointer.strength * (0.35 + dot.seed * 0.6) * dot.mask;
          }
        }

        const level = Math.min(LEVELS, Math.round(light * LEVELS));
        if (level > 0) buckets[level].push(dot);
      }

      buckets.forEach((bucket, level) => {
        ctx.fillStyle = SHADES[level];
        for (const dot of bucket) ctx.fillRect(dot.x - DOT / 2, dot.y - DOT / 2, DOT, DOT);
      });
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - last < FRAME_MS - 2) return;
      last = now;
      pointer.strength += (pointer.target - pointer.strength) * 0.12;
      draw(now / 1000);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      if (reduced.matches) {
        pointer.strength = 0;
        draw(0);
      } else {
        frame = requestAnimationFrame(tick);
      }
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      dots = buildDots(width, height);
      // Redraw at once: changing the canvas size clears it.
      draw(reduced.matches ? 0 : performance.now() / 1000);
    };

    const onMove = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = event.clientX - box.left;
      pointer.y = event.clientY - box.top;
      pointer.target = 1;
    };
    const onLeave = () => {
      pointer.target = 0;
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    start();

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    reduced.addEventListener("change", start);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      reduced.removeEventListener("change", start);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="absolute inset-0 size-full" />;
}
