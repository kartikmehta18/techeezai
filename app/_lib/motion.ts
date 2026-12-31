import { useSyncExternalStore } from "react";

// One switch for all background motion: a page's pause button also stills the booking bar.
let paused = false;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function toggleMotion() {
  paused = !paused;
  for (const listener of listeners) listener();
}

export function useMotionPaused() {
  return useSyncExternalStore(
    subscribe,
    () => paused,
    () => false,
  );
}

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribeToReduced(listener: () => void) {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

/** Whether the visitor's device asks for less movement. */
export function useReducedMotion() {
  return useSyncExternalStore(
    subscribeToReduced,
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );
}
