type CalQueue = ((...instruction: unknown[]) => void) & {
  q?: unknown[][];
  ns?: Record<string, unknown>;
  loaded?: boolean;
};

declare global {
  interface Window {
    Cal?: CalQueue;
  }
}

const SCRIPT = "https://app.cal.com/embed/embed.js";

/**
 * Returns Cal.com's embed function, loading its script on first use.
 * Calls made before the script arrives wait in `q`, where the script looks for them.
 */
export function getCal(onError: () => void): CalQueue {
  if (window.Cal) return window.Cal;

  const cal: CalQueue = (...instruction) => {
    cal.q?.push(instruction);
  };
  cal.q = [];
  cal.ns = {};
  cal.loaded = true;
  window.Cal = cal;

  const script = document.createElement("script");
  script.src = SCRIPT;
  script.onerror = () => {
    // Forget the failed attempt, so a later visit to the page tries again.
    script.remove();
    window.Cal = undefined;
    onError();
  };
  document.head.append(script);
  return cal;
}
