"use client";

import Link from "next/link";
import { type UIEvent, useState } from "react";
import { useMotionPaused } from "../_lib/motion";
import { BOOKING_URL } from "../_lib/site";
import { CornerMark } from "./corner-mark";
import { DotIcon } from "./dot-icon";
import { MotionButton } from "./motion-button";
import { Place, PlaceDefs, type PlaceName } from "./place";
import { RollText } from "./roll-text";

type Client = { place: PlaceName; name: string; who: string; job: string; build: string };

// The same five groups, in the same order, as the Control Panel section.
const CLIENTS: Client[] = [
  {
    place: "bank",
    name: "Finance",
    who: "Accountants and finance teams",
    job: "Checking every invoice by hand.",
    build: "An app that reads each invoice and shows you what looks wrong.",
  },
  {
    place: "shop",
    name: "Online stores",
    who: "Shops that sell and ship",
    job: "Answering “Where is my order?” all day.",
    build: "An app that answers order questions and handles returns.",
  },
  {
    place: "clinic",
    name: "Bookings",
    who: "Clinics, estate agents, courses",
    job: "Losing clients who ask after hours.",
    build: "An app that replies at any hour and books the visit.",
  },
  {
    place: "studio",
    name: "Marketing",
    who: "Agencies and content teams",
    job: "Writing every post from zero.",
    build: "An app that drafts posts in your style. You approve them.",
  },
  {
    place: "tower",
    name: "SaaS",
    who: "Founders and product owners",
    job: "A good idea, and no one to build it.",
    build: "The first version of your product, ready for real users.",
  },
];

/** A street of five kinds of business. Choosing one turns its lights on and shows where we start. */
export function WhoItIsFor() {
  const [current, setCurrent] = useState(0);
  const paused = useMotionPaused();
  const { job, build } = CLIENTS[current];

  // On phones the street is wider than the screen, and the place in the middle is the chosen one.
  const hiddenWidth = (street: Element) =>
    window.matchMedia("(width < 48rem)").matches ? street.scrollWidth - street.clientWidth : 0;

  const followScroll = ({ currentTarget: street }: UIEvent<HTMLUListElement>) => {
    const hidden = hiddenWidth(street);
    if (hidden) setCurrent(Math.round((street.scrollLeft / hidden) * (CLIENTS.length - 1)));
  };

  const choose = (index: number, street: Element) => {
    const hidden = hiddenWidth(street);
    if (hidden) street.scrollTo({ left: (index / (CLIENTS.length - 1)) * hidden });
    else setCurrent(index);
  };

  return (
    <section
      id="who-it-is-for"
      aria-labelledby="who-it-is-for-title"
      tabIndex={-1}
      className="relative scroll-mt-[calc(-1*var(--bar-height))] outline-none border-t border-line font-medium tracking-[-0.02em]"
    >
      <CornerMark className="-top-[9px] -left-[9px]" />
      <CornerMark className="-top-[9px] -right-[9px]" />
      <PlaceDefs />

      <div className="px-5 pt-12 lg:px-6 lg:pt-16">
        <p className="text-[15px] text-muted">Who it is for</p>
        <h2
          id="who-it-is-for-title"
          className="mt-4 text-[clamp(1.75rem,1.1rem+3vw,3.75rem)] leading-[1.1] tracking-[-0.055em]"
        >
          <span className="block">Find your business.</span>{" "}
          <span className="block text-muted">See what we build first.</span>
        </h2>
      </div>

      <ul
        onScroll={followScroll}
        className="flex snap-x snap-mandatory overflow-x-auto overflow-y-hidden scroll-smooth px-[19%] motion-reduce:scroll-auto [scrollbar-width:none] md:grid md:grid-cols-5 md:overflow-visible md:px-0 lg:-mt-14"
      >
        {CLIENTS.map(({ place, name, who }, index) => (
          <li key={name} className="grid w-full shrink-0 snap-center md:w-auto">
            <button
              type="button"
              aria-pressed={index === current}
              onClick={(event) => choose(index, event.currentTarget.closest("ul")!)}
              className="group flex flex-col -outline-offset-2"
            >
              <Place name={place} active={index === current} paused={paused} />
              <span className="relative w-full grow border-t border-line px-3 pt-5 pb-7 text-center">
                <span
                  aria-hidden
                  className="absolute inset-x-0 -top-px h-px scale-x-0 bg-ink transition-transform duration-500 ease-out group-aria-pressed:scale-x-100 motion-reduce:transition-none"
                />
                <span className="block text-lg tracking-[-0.03em] text-muted transition-colors duration-300 group-hover:text-ink group-aria-pressed:text-ink lg:text-xl">
                  {name}
                </span>
                <span className="mt-1 block text-[15px] leading-snug text-balance text-muted">
                  {who}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div className="grid border-y border-line bg-panel lg:grid-cols-[2fr_3fr]">
        <div className="px-5 py-7 lg:px-6 lg:py-10">
          <p className="text-[15px] text-muted">The slow job</p>
          <p
            key={job}
            className="reveal-block mt-3 min-h-[2lh] max-w-[15em] text-[clamp(1.375rem,1.1rem+0.9vw,1.875rem)] leading-[1.25] tracking-[-0.045em] text-balance text-muted"
          >
            {job}
          </p>
        </div>

        <div className="relative flex flex-col gap-7 border-line px-5 py-7 max-lg:border-t lg:border-l lg:py-10 lg:pr-6 lg:pl-14 xl:flex-row xl:items-end xl:justify-between">
          <span
            aria-hidden
            className="absolute grid size-11 place-items-center rounded-full border border-line bg-control max-lg:-top-[22px] max-lg:right-5 max-lg:rotate-90 lg:top-1/2 lg:-left-[22px] lg:-translate-y-1/2"
          >
            <DotIcon glyph="right" className="size-3.5" />
          </span>
          <div role="status">
            <p className="text-[15px] text-muted">What we build first</p>
            <p
              key={build}
              className="reveal-block mt-3 min-h-[3lh] max-w-[19em] text-[clamp(1.375rem,1.1rem+0.9vw,1.875rem)] leading-[1.25] tracking-[-0.045em] text-balance sm:min-h-[2lh]"
            >
              {build}
            </p>
          </div>
          <Link
            href={BOOKING_URL}
            className="flex h-[52px] shrink-0 items-center justify-center rounded-full border border-mark bg-control px-6 tracking-[-0.03em] transition-colors hover:bg-line xl:self-end"
          >
            <RollText>Start with this</RollText>
          </Link>
        </div>
      </div>

      <div className="relative py-6 pr-20 pl-5 lg:pl-6">
        <p className="text-[17px] tracking-[-0.03em] text-muted">
          Not on this street? If a job repeats, we can build for it.
        </p>
        <MotionButton />
      </div>
    </section>
  );
}
