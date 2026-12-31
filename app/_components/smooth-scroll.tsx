"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useReducedMotion } from "../_lib/motion";

/**
 * The mouse wheel glides instead of jumping, and links within a page glide to their section.
 * Touch screens keep their own scrolling. Off for visitors who ask for less movement.
 */
export function SmoothScroll() {
  const lenis = useRef<Lenis | null>(null);
  const reduced = useReducedMotion();
  const pathname = usePathname();

  useEffect(() => {
    if (reduced) return;
    const scroller = new Lenis({ autoRaf: true, lerp: 0.11 });
    lenis.current = scroller;

    const onClick = (event: MouseEvent) => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element).closest?.("a");
      if (!link || link.target || link.origin !== location.origin) return;
      if (link.pathname !== location.pathname || !link.hash) return;
      const name = decodeURIComponent(link.hash.slice(1));
      const section = document.getElementById(name);
      if (!section && name !== "top") return;

      // Runs before the link's own handler, which leaves handled clicks alone.
      event.preventDefault();
      if (link.hash !== location.hash) history.pushState(null, "", link.hash);
      section?.focus({ preventScroll: true });
      scroller.scrollTo(section ?? 0, {
        duration: 1.2,
        easing: (t) => 1 - (1 - t) ** 4,
        // The keyboard shortcut past the menu should not take time.
        immediate: name === "main",
      });
    };
    document.addEventListener("click", onClick, { capture: true });

    return () => {
      document.removeEventListener("click", onClick, { capture: true });
      scroller.destroy();
      lenis.current = null;
    };
  }, [reduced]);

  // A new page starts still: any glide left over from the last one ends here.
  useEffect(() => {
    lenis.current?.stop();
    lenis.current?.start();
  }, [pathname]);

  return null;
}
