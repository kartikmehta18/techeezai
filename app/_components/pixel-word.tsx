"use client";

import { useEffect, useRef } from "react";
import { hash } from "../_lib/hash";
import { useMotionPaused, useReducedMotion } from "../_lib/motion";
import { startPixelWall } from "../_lib/pixel-wall";
import { type Relief, raiseWord, shine } from "../_lib/relief";

const SWEEP_SECONDS = 2.4;

/**
 * A word in raised pixels across the full width. Light passes over it once when it is first seen,
 * then it rests until a pointer moves over it.
 */
export function PixelWord({ children: word }: { children: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const paused = useMotionPaused();
  const reduced = useReducedMotion();
  const running = !paused && !reduced;
  const scene = useRef({ time: 0, x: 0.3, y: 0.1, goal: { x: 0.5, y: 0.1 } });

  useEffect(() => {
    const canvas = ref.current;
    const wall = canvas?.parentElement;
    if (!canvas || !wall) return;
    const now = scene.current;
    let relief: Relief | undefined;
    let drawn: ImageData | undefined;

    const draw = (picture: ImageData, passed: number) => {
      const { width, height, data } = picture;
      const resized = drawn !== picture;
      const [moveX, moveY] = [now.goal.x - now.x, now.goal.y - now.y];
      const sweeping = running && now.time < SWEEP_SECONDS;
      if (!resized && !sweeping && Math.hypot(moveX, moveY) < 0.002) return;
      if (resized || !relief) {
        relief = raiseWord(word, getComputedStyle(canvas).fontFamily, width, height);
        drawn = picture;
      }
      now.time += passed;
      now.x += moveX * Math.min(1, passed * 5);
      now.y += moveY * Math.min(1, passed * 5);

      const [lightX, lightY, lightZ] = [now.x * width, now.y * height, height * 0.7];
      const sweep = sweeping ? (now.time / SWEEP_SECONDS) * (width + height * 2) - height : -999;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const i = y * width + x;
          const roll = hash(x, y);
          const [toX, toY] = [lightX - x, lightY - y];
          const band = Math.exp(-(((x + y * 0.6 - sweep) / 9) ** 2));
          const lamp = Math.exp(-Math.sqrt(toX * toX + toY * toY) / (height * 0.7));
          const back = 0.05 + (lamp * 0.22 + band * 0.12) * (0.3 + roll * 0.7);
          const front = shine(relief, i, toX, toY, lightZ, band) * (0.68 + lamp * 0.6 + band * 0.4);
          const light = front * (0.9 + roll * 0.14) + back * (1 - relief.cover[i]);
          data[i * 4] = data[i * 4 + 1] = data[i * 4 + 2] = light * 252;
        }
      }
    };

    const follow = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const box = wall.getBoundingClientRect();
      now.goal = {
        x: (event.clientX - box.left) / box.width,
        y: (event.clientY - box.top) / box.height,
      };
    };

    // The word is drawn in the page's own font, which may still be loading.
    let stop: (() => void) | undefined;
    let gone = false;
    const start = () => {
      if (gone) return;
      stop = startPixelWall(canvas, { running, draw });
      if (running) wall.addEventListener("pointermove", follow);
    };
    document.fonts.load(`600 40px ${getComputedStyle(canvas).fontFamily}`).then(start, start);

    return () => {
      gone = true;
      stop?.();
      wall.removeEventListener("pointermove", follow);
    };
  }, [word, running]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pixel-wall pixel-wall-fine pixel-wall-word absolute top-0 left-0 max-w-none"
    />
  );
}
