import { useSyncExternalStore } from "react";

// One switch for all background motion: the hero's pause button also stills the booking bar.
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
