"use client";

import { useEffect, useRef, useState } from "react";
import { useMotionPaused, useReducedMotion } from "../_lib/motion";
import { BOOKING_URL, VISUALEEZ_URL } from "../_lib/site";
import { ActionLink } from "./action-link";
import { CornerMark } from "./corner-mark";
import { DotIcon } from "./dot-icon";
import { PixelLight } from "./pixel-light";
import { RollText } from "./roll-text";

const POSTER = "/visualeez/walkthrough.webp";

// `start` is the second at which the step begins in the recording; the last one ends at `END`.
const STEPS = [
  { name: "Choose a template.", text: "Pick a look you like.", start: 2.3 },
  { name: "Type your topic.", text: "AI plans it. You check the plan.", start: 5.6 },
  { name: "AI makes it.", text: "Words, pictures and design.", start: 8.8 },
  { name: "Make it yours.", text: "Change anything you want.", start: 12.5 },
];
const END = 16.4;

/** Our own live product, shown by a recording that visitors can jump around in. */
export function Proof() {
  const video = useRef<HTMLVideoElement>(null);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const [step, setStep] = useState(0);
  const [inView, setInView] = useState(false);
  const paused = useMotionPaused();
  const reduced = useReducedMotion();

  // The visitor's own choice counts until the site-wide pause changes.
  const [choice, setChoice] = useState<{ play: boolean; paused: boolean } | null>(null);
  const wanted = choice?.paused === paused ? choice.play : !paused && !reduced;
  const playing = inView && wanted;

  useEffect(() => {
    if (!video.current) return;
    const visibility = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.35,
    });
    visibility.observe(video.current);
    return () => visibility.disconnect();
  }, []);

  useEffect(() => {
    const player = video.current;
    if (!player || !playing) return;
    // A browser that saves power may refuse; the poster and the steps still work.
    player.play().catch(() => {});

    let frame = 0;
    const follow = () => {
      frame = requestAnimationFrame(follow);
      const now = player.currentTime;
      const current = Math.max(0, STEPS.findLastIndex(({ start }) => now >= start - 0.05));
      setStep(current);
      const { start } = STEPS[current];
      const end = STEPS[current + 1]?.start ?? END;
      const done = Math.min(1, Math.max(0, (now - start) / (end - start)));
      bars.current[current]?.style.setProperty("scale", `${done} 1`);
    };
    follow();
    return () => {
      cancelAnimationFrame(frame);
      player.pause();
    };
  }, [playing]);

  const jump = (index: number) => {
    if (video.current) video.current.currentTime = STEPS[index].start;
    setStep(index);
    setChoice({ play: true, paused });
  };

  return (
    <section
      aria-labelledby="proof-title"
      className="relative border-t border-line font-medium tracking-[-0.02em]"
    >
      <CornerMark className="-top-[9px] -left-[9px]" />
      <CornerMark className="-top-[9px] -right-[9px]" />

      <div className="flex flex-col gap-8 px-5 pt-12 pb-8 lg:flex-row lg:items-end lg:justify-between lg:px-6 lg:pt-16 lg:pb-10">
        <div>
          <p className="flex items-center gap-3 text-[15px] text-muted">
            Our own product
            <span className="flex items-center gap-2 rounded-full border border-mark px-2.5 py-0.5 text-[13px] text-ink">
              <span aria-hidden className="size-1.5 bg-ink" />
              Live
            </span>
          </p>
          <h2
            id="proof-title"
            className="mt-4 text-[clamp(1.875rem,1.2rem+3vw,3.75rem)] leading-[1.1] tracking-[-0.055em]"
          >
            <span className="block">We built Visualeez.</span>{" "}
            <span className="block text-muted">You can use it today.</span>
          </h2>
        </div>

        <div className="flex flex-col gap-5 lg:items-end lg:text-right">
          <p className="max-w-[20em] text-[17px] leading-normal tracking-[-0.03em] text-balance text-muted">
            Type a topic, and AI turns it into an animated infographic.
          </p>
          <a
            href={VISUALEEZ_URL}
            target="_blank"
            rel="noopener"
            className="flex h-[52px] items-center justify-center gap-3 rounded-full bg-ink px-6 sm:w-fit tracking-[-0.03em] text-page transition-colors hover:bg-ink-dim"
          >
            <RollText>Open Visualeez</RollText>
            <DotIcon glyph="out" className="size-3.5" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </div>
      </div>

      <div className="grid border-y border-line lg:grid-cols-[1fr_minmax(300px,25%)] 2xl:grid-cols-[1fr_30%]">
        {/* The only colour on the page. It fades in as the recording comes into view. */}
        <div
          data-lit={inView}
          className="proof-screen relative overflow-clip p-[18px] sm:p-9 lg:p-[45px]"
        >
          <PixelLight video={video} poster={POSTER} running={playing} />
          <video
            ref={video}
            width={1920}
            height={1080}
            poster={POSTER}
            preload="none"
            muted
            loop
            playsInline
            aria-label="Visualeez walkthrough, 17 seconds, no sound"
            className="relative block h-auto w-full rounded-lg bg-page outline outline-white/15"
          >
            <source
              src="/visualeez/walkthrough-1080.mp4"
              type="video/mp4"
              media="(min-width: 1280px)"
            />
            <source src="/visualeez/walkthrough-720.mp4" type="video/mp4" />
          </video>
          <button
            type="button"
            onClick={() => setChoice({ play: !wanted, paused })}
            aria-label={wanted ? "Pause the walkthrough" : "Play the walkthrough"}
            className="absolute right-3 bottom-3 grid size-11 place-items-center rounded-full border border-line bg-control text-ink transition-colors hover:bg-line"
          >
            <DotIcon glyph={wanted ? "pause" : "play"} className="size-3" />
          </button>
        </div>

        <div className="flex flex-col border-line max-lg:border-t lg:border-l">
          <p className="px-5 py-5 text-[15px] text-muted lg:px-6">
            A short walkthrough of the real app
          </p>
          <ol className="grid grow auto-rows-fr sm:max-lg:grid-cols-4">
            {STEPS.map(({ name, text }, index) => (
              <li
                key={name}
                className="relative grid border-t border-dashed border-line sm:max-lg:not-first:border-l"
              >
                <span
                  aria-hidden
                  ref={(bar) => {
                    bars.current[index] = bar;
                  }}
                  className={`absolute inset-x-0 -top-px h-px origin-left bg-ink ${index === step ? "" : "hidden"}`}
                  style={{ scale: "0 1" }}
                />
                <button
                  type="button"
                  aria-pressed={index === step}
                  onClick={() => jump(index)}
                  className="group flex items-center gap-5 px-5 py-4 text-left -outline-offset-2 transition-colors hover:bg-panel sm:max-lg:flex-col sm:max-lg:items-start sm:max-lg:gap-3 lg:px-6"
                >
                  <span className="w-3 text-[17px] text-muted transition-colors duration-300 group-aria-pressed:text-ink">
                    {index + 1}
                  </span>
                  <span className="text-[17px] leading-normal tracking-[-0.03em] text-muted lg:text-lg lg:leading-normal">
                    <span className="block transition-colors duration-300 group-hover:text-ink group-aria-pressed:text-ink">
                      {name}
                    </span>
                    {text}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="flex flex-col gap-5 px-5 py-6 md:flex-row md:items-center md:justify-between lg:px-6">
        <p className="text-[17px] tracking-[-0.03em] text-muted">
          <span className="text-ink">Planned, built and run by us.</span> We can do the same for you.
        </p>
        <ActionLink
          href={BOOKING_URL}
          className="flex h-[52px] shrink-0 items-center justify-center rounded-full border border-mark bg-control px-6 tracking-[-0.03em] transition-colors hover:bg-line"
        >
          <RollText>Build mine</RollText>
        </ActionLink>
      </div>
    </section>
  );
}
