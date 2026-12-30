"use client";

import { useEffect, useRef, useState } from "react";
import { getCal } from "../_lib/cal";
import { CAL_LINK } from "../_lib/site";
import { DotDisplay } from "./dot-display";

// After this long without an answer, stop waiting and point to the link instead.
const PATIENCE_MS = 20_000;

// Cal.com's own colour names, set to ours.
const COLORS = {
  "cal-brand": "#fafafa",
  "cal-brand-text": "#000000",
  "cal-bg": "#0a0a0a",
  "cal-bg-muted": "#0a0a0a",
  "cal-bg-emphasis": "#262626",
  "cal-border": "#1f1f1f",
  "cal-border-subtle": "#1f1f1f",
  "cal-border-booker": "#0a0a0a",
  "cal-text-emphasis": "#fafafa",
};

type Status = "loading" | "ready" | "failed";

/** The live Cal.com calendar, in the site's colours. */
export function BookingCalendar() {
  const host = useRef<HTMLDivElement>(null);
  const requested = useRef(false);
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    const element = host.current;
    if (!element) return;

    const onReady = () => {
      clearTimeout(timer);
      setStatus("ready");
    };
    const onFailed = () => {
      clearTimeout(timer);
      setStatus("failed");
    };
    // A slow calendar that arrives after this still replaces the message.
    const timer = setTimeout(
      () => setStatus((now) => (now === "loading" ? "failed" : now)),
      PATIENCE_MS,
    );

    const cal = getCal(onFailed);
    cal("on", { action: "linkReady", callback: onReady });
    cal("on", { action: "linkFailed", callback: onFailed });

    // Next.js keeps this page while visitors look at others, so ask for the calendar only once.
    if (!requested.current) {
      requested.current = true;
      cal("init", { origin: "https://app.cal.com" });
      cal("inline", {
        elementOrSelector: element,
        calLink: CAL_LINK,
        // On phones, the times open after a day is picked, which keeps the page short.
        config: { theme: "dark", layout: "month_view", useSlotsViewOnSmallScreen: "true" },
      });
      cal("ui", {
        theme: "dark",
        cssVarsPerTheme: { light: COLORS, dark: COLORS },
      });
    }

    return () => {
      clearTimeout(timer);
      cal("off", { action: "linkReady", callback: onReady });
      cal("off", { action: "linkFailed", callback: onFailed });
    };
  }, []);

  return (
    <div className="relative min-h-[520px]" aria-busy={status === "loading"}>
      <div ref={host} className={status === "ready" ? "" : "invisible"} />
      {status !== "ready" && (
        <div className="absolute inset-0 flex flex-col items-center gap-6 px-5 pt-6 text-center">
          <DotDisplay
            picture={status === "loading" ? "calendar" : "no"}
            scanning={status === "loading"}
            className="size-[118px]"
          />
          <p role="status" className="tracking-[-0.02em] text-muted">
            {status === "loading"
              ? "Finding free times"
              : "The calendar didn’t load. Open it on Cal.com below."}
          </p>
        </div>
      )}
    </div>
  );
}
