"use client";

import { useEffect, useRef } from "react";

const CELL = 8;
const DOT = 3;
const FRAME_MS = 1000 / 24;
const LEVELS = 24;
const PULSE_SECONDS = 8;
const POINTER_RADIUS = 130;
const SETTLE_SECONDS = 0.18;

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

type Clearing = { x: number; y: number; width: number; height: number };

function buildDots(width: number, height: number, text: Clearing): Dot[] {
  const dots: Dot[] = [];
  // Keep an ellipse around the text dark, so it stays easy to read at any screen size.
  const rx = Math.min(width * 0.52, text.width * 0.55);
  const ry = text.height * 0.54;

  for (let y = CELL / 2; y < height; y += CELL) {
    for (let x = CELL / 2; x < width; x += CELL) {
      const ellipse = Math.hypot((x - text.x) / rx, (y - text.y) / ry);
      const mask = smoothstep(0.9, 1.5, ellipse) * (1 - smoothstep(height * 0.84, height, y));
      if (mask < 0.02) continue;
      dots.push({
        x,
        y,
        mask,
        seed: hash(x, y),
        rate: 0.4 + hash(y, x) * 1.2,
        dist: Math.hypot(x - text.x, y - text.y),
      });
    }
  }
  return dots;
}

/** Fills its nearest positioned parent and stays dark around the sibling marked `data-dots-clear`. */
export function DotField({ paused = false }: { paused?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  const refresh = useRef<(() => void) | null>(null);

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
    let seconds = 0;
    let visible = true;
    let resting = false;
    // 1 while moving, 0 once paused; it eases between the two.
    let speed = pausedRef.current ? 0 : 1;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const reach = Math.hypot(width, height) / 2 + 200;
      const energy = 0.4 + 0.6 * speed;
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
        light *= dot.mask * energy;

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
      const step = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (!visible) return;

      const target = pausedRef.current ? 0 : 1;
      speed += (target - speed) * (1 - Math.exp(-step / SETTLE_SECONDS));
      if (Math.abs(target - speed) < 0.005) speed = target;
      const glow = pausedRef.current ? 0 : pointer.target;
      pointer.strength += (glow - pointer.strength) * 0.12;
      if (speed === 0 && pointer.strength < 0.01) {
        // Fully paused: draw the last frame once, then rest.
        if (!resting) draw();
        resting = true;
        return;
      }
      resting = false;
      seconds += step * speed;
      draw();
    };

    const start = () => {
      cancelAnimationFrame(frame);
      if (reduced.matches) {
        pointer.strength = 0;
        speed = pausedRef.current ? 0 : 1;
        draw();
      } else {
        frame = requestAnimationFrame(tick);
      }
    };

    const text = canvas.parentElement?.querySelector("[data-dots-clear]") ?? canvas;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const origin = canvas.getBoundingClientRect();
      const box = text.getBoundingClientRect();
      dots = buildDots(width, height, {
        x: box.left - origin.left + box.width / 2,
        y: box.top - origin.top + box.height / 2,
        width: box.width,
        height: box.height,
      });
      // Redraw at once: changing the canvas size clears it.
      draw();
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
    observer.observe(text);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    visibility.observe(canvas);
    refresh.current = start;
    resize();
    start();

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    reduced.addEventListener("change", start);

    return () => {
      cancelAnimationFrame(frame);
      refresh.current = null;
      observer.disconnect();
      visibility.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      reduced.removeEventListener("change", start);
    };
  }, []);

  useEffect(() => {
    pausedRef.current = paused;
    refresh.current?.();
  }, [paused]);

  return <canvas ref={ref} aria-hidden className="absolute inset-0 size-full" />;
}
