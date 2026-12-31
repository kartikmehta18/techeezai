"use client";

import { useEffect, useRef } from "react";
import { hash } from "../_lib/hash";
import { useMotionPaused, useReducedMotion } from "../_lib/motion";
import { startPixelWall } from "../_lib/pixel-wall";
import { getRelief, type Relief, type ReliefName, shine } from "../_lib/relief";

// Distances are in pixels of the wall, times in seconds.
const LARGEST = 62;
const CHANGE_SPEED = 70;
const SWEEP = { every: 4.5, speed: 75, width: 5 };

/**
 * A wall of small pixels with a raised, shiny picture in the middle. A light drifts over it, or
 * follows the pointer. A new picture spreads out from the centre behind a ring of light.
 */
export function PixelRelief({ picture }: { picture: ReliefName }) {
  const paused = useMotionPaused();
  const reduced = useReducedMotion();
  const running = !paused && !reduced;
  const ref = useRef<HTMLCanvasElement>(null);
  const scene = useRef({
    time: 1,
    from: picture,
    to: picture,
    changedAt: -9,
    light: { x: -0.25, y: -0.3 },
    pointer: null as { x: number; y: number } | null,
  });

  useEffect(() => {
    const canvas = ref.current;
    const wall = canvas?.parentElement;
    if (!canvas || !wall) return;

    const now = scene.current;
    if (now.to !== picture) {
      now.from = now.to;
      now.to = picture;
      now.changedAt = now.time;
    }

    const draw = ({ width, height, data }: ImageData, passed: number) => {
      now.time += passed;
      const { time, light } = now;
      const size = Math.max(1, Math.min(LARGEST, Math.floor(Math.min(width, height) * 0.8)));
      const left = Math.round((width - size) / 2);
      const top = Math.round((height - size) / 2);
      const [before, after] = [getRelief(now.from, size), getRelief(now.to, size)];

      // The light is measured from the centre, in picture sizes.
      const goal = now.pointer ?? { x: Math.sin(time * 0.7) * 0.55, y: Math.cos(time * 0.5) * 0.45 };
      light.x += (goal.x - light.x) * Math.min(1, passed * 5);
      light.y += (goal.y - light.y) * Math.min(1, passed * 5);
      const lightX = width / 2 + light.x * size;
      const lightY = height / 2 + light.y * size;
      const lightZ = size * 0.42;

      const front = running ? (time - now.changedAt) * CHANGE_SPEED : Infinity;
      const frontFade = Math.max(0, 1 - front / (size * 1.5));
      const sweep = (time % SWEEP.every) * SWEEP.speed - size * 0.3;

      const shade = (relief: Relief, i: number, x: number, y: number) => {
        const band = Math.exp(-(((x - left + (y - top) * 0.6 - sweep) / SWEEP.width) ** 2));
        return shine(relief, i, lightX - x, lightY - y, lightZ, band);
      };

      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const roll = hash(x, y);
          const far = Math.hypot(x - width / 2, y - height / 2);
          const [u, v] = [x - left, y - top];

          let cover = 0;
          let object = 0;
          if (u >= 0 && v >= 0 && u < size && v < size) {
            const i = v * size + u;
            const changed = Math.min(1, Math.max(0, (front - far + roll * 8) / 6));
            cover = after.cover[i] * changed + before.cover[i] * (1 - changed);
            if (changed > 0) object += shade(after, i, x, y) * changed;
            if (changed < 1) object += shade(before, i, x, y) * (1 - changed);
            object *= 0.9 + roll * 0.14;
          }

          // Each pixel of the wall changes its mind at its own moment.
          const mood = hash(x + Math.floor(time * 0.5 + roll * 9) * 31, y);
          const twinkle = mood > 0.95 ? 0.26 : mood > 0.8 ? 0.09 : 0;
          const lamp = Math.exp(-Math.hypot(x - lightX, y - lightY) / (size * 0.3)) * 0.24;
          const glow = Math.exp(-far / (size * 0.42)) * 0.2 * (0.3 + roll);
          const wall = 0.05 + twinkle * Math.exp(-far / size) + glow + lamp * (0.4 + roll * 0.6);
          const ring = Math.exp(-(((far - front) / 3) ** 2)) * frontFade * (0.3 + roll * 0.7);

          const at = (y * width + x) * 4;
          data[at] = data[at + 1] = data[at + 2] = (object + wall * (1 - cover) + ring * 0.9) * 252;
        }
      }
    };

    const stop = startPixelWall(canvas, { running, draw });
    if (!running) return stop;

    const follow = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const box = wall.getBoundingClientRect();
      const step = canvas.clientWidth / canvas.width;
      const size = Math.min(LARGEST * step, Math.min(box.width, box.height) * 0.8);
      now.pointer = {
        x: (event.clientX - box.left - box.width / 2) / size,
        y: (event.clientY - box.top - box.height / 2) / size,
      };
    };
    const release = () => {
      now.pointer = null;
    };
    wall.addEventListener("pointermove", follow);
    wall.addEventListener("pointerleave", release);
    return () => {
      stop?.();
      release();
      wall.removeEventListener("pointermove", follow);
      wall.removeEventListener("pointerleave", release);
    };
  }, [picture, running]);

  return (
    <canvas ref={ref} aria-hidden className="pixel-wall pixel-wall-fine absolute top-0 left-0 max-w-none" />
  );
}
