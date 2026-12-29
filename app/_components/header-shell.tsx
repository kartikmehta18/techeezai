"use client";

import { type ReactNode, useEffect, useState } from "react";

/** Keeps the menu on screen; the booking bar above it leaves on scroll down and returns on scroll up. */
export function HeaderShell({ children }: { children: ReactNode }) {
  const [barHidden, setBarHidden] = useState(false);

  useEffect(() => {
    let last = window.scrollY;

    const onScroll = () => {
      // Safari reports positions past both ends of the page while it bounces.
      const end = document.documentElement.scrollHeight - window.innerHeight;
      const y = Math.min(Math.max(window.scrollY, 0), end);
      const nearTop = y < 30;
      if (!nearTop && Math.abs(y - last) < 6) return;
      setBarHidden(!nearTop && y > last);
      last = y;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-bar={barHidden ? "hidden" : "shown"}
      className="site-header sticky top-0 z-40 border-b border-line bg-page/85 backdrop-blur-md"
    >
      {children}
    </header>
  );
}
