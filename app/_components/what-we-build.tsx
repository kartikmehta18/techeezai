"use client";

import { useState } from "react";
import { useMotionPaused } from "../_lib/motion";
import { BuildIcon, BuildStack } from "./build-stack";
import { CornerMark } from "./corner-mark";
import { MotionButton } from "./motion-button";

// In the order of the layers, from the top of the stack down.
const BUILDS = [
  { name: "AI apps.", text: "They do your daily work, like invoices and orders." },
  { name: "SaaS products.", text: "Your idea, built, launched and ready to sell." },
  { name: "Websites.", text: "Clients find you, ask and book at any time." },
];

/** The three things we build. They take turns, and pointing at one lights up its layer. */
export function WhatWeBuild() {
  const [active, setActive] = useState(0);
  const paused = useMotionPaused();

  return (
    <section
      id="what-we-build"
      aria-labelledby="what-we-build-title"
      tabIndex={-1}
      className="relative scroll-mt-[calc(-1*var(--bar-height))] outline-none grid border-t border-line font-medium tracking-[-0.02em] lg:grid-cols-2 lg:grid-rows-[auto_1fr]"
    >
      <CornerMark className="-top-[9px] -left-[9px]" />
      <CornerMark className="-top-[9px] -right-[9px]" />

      <div className="px-5 pt-12 pb-8 lg:px-6 lg:pt-16 lg:pb-12">
        <p className="text-[15px] text-muted">What we build</p>
        <h2
          id="what-we-build-title"
          className="mt-4 text-[clamp(1.875rem,1.2rem+3vw,3.75rem)] leading-[1.1] tracking-[-0.055em]"
        >
          <span className="block">Apps, products</span> <span className="block">and websites.</span>
        </h2>
      </div>

      <div className="relative flex items-center justify-center overflow-clip border-line px-5 py-4 max-lg:border-t lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:border-l lg:py-8">
        <span aria-hidden className="absolute inset-y-0 left-1/2 border-l border-dashed border-line" />
        <BuildStack active={active} paused={paused} />
        <MotionButton />
      </div>

      <ul data-paused={paused} className="grid auto-rows-fr">
        {BUILDS.map(({ name, text }, index) => (
          <li key={name} className="relative grid border-t border-dashed border-line">
            {index === active && (
              <span
                aria-hidden
                onAnimationEnd={() => setActive((active + 1) % BUILDS.length)}
                className="build-timer absolute inset-x-0 -top-px h-px bg-ink"
              />
            )}
            <button
              type="button"
              aria-pressed={index === active}
              onClick={() => setActive(index)}
              onFocus={() => setActive(index)}
              onPointerEnter={(event) => event.pointerType === "mouse" && setActive(index)}
              className="group flex items-center gap-5 px-5 py-4 text-left sm:py-6 -outline-offset-2 lg:gap-8 lg:px-6"
            >
              <span
                aria-hidden
                className="opacity-40 transition-opacity duration-500 group-aria-pressed:opacity-100"
              >
                <BuildIcon index={index} />
              </span>
              <span className="max-w-[21em] text-[17px] leading-normal tracking-[-0.03em] text-muted lg:text-lg">
                <span className="transition-colors duration-500 group-aria-pressed:text-ink">{name}</span>{" "}
                {text}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
