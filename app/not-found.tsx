import type { Metadata } from "next";
import Link from "next/link";
import { MotionButton } from "./_components/motion-button";
import { PixelRelief } from "./_components/pixel-relief";
import { RollText } from "./_components/roll-text";
import { BOOKING_URL } from "./_lib/site";

export const metadata: Metadata = { title: "Page not found | Techeez" };

export default function NotFound() {
  return (
    <section className="grid min-h-[calc(100svh-var(--header-height))] font-medium max-lg:grid-rows-[1fr_auto] lg:grid-cols-2">
      <div className="relative min-h-[300px] overflow-clip border-line bg-panel lg:border-r">
        <PixelRelief picture="question" />
        <MotionButton />
      </div>
      <div className="flex flex-col justify-center border-line px-5 py-12 max-lg:border-t lg:px-12">
        <p className="text-[15px] tracking-[-0.02em] text-muted">Error 404</p>
        <h1 className="mt-4 text-[clamp(2.125rem,1.2rem+3.4vw,4.25rem)] leading-[1.08] tracking-[-0.055em]">
          <span className="block">Nothing here.</span>{" "}
          <span className="block text-muted">Let&apos;s get you back.</span>
        </h1>
        <p className="mt-6 max-w-[24em] text-[17px] leading-[1.55] tracking-[-0.03em] text-muted sm:text-lg">
          This page does not exist, or it has moved.
        </p>
        <div className="mt-9 flex flex-col gap-3 tracking-[-0.03em] sm:flex-row">
          <Link
            href="/"
            className="flex h-[52px] items-center justify-center rounded-full bg-ink px-6 text-page transition-colors hover:bg-ink-dim"
          >
            <RollText>Go to the home page</RollText>
          </Link>
          <Link
            href={BOOKING_URL}
            className="flex h-[52px] items-center justify-center rounded-full border border-line bg-control px-6 transition-colors hover:bg-line"
          >
            <RollText>Book a free review</RollText>
          </Link>
        </div>
      </div>
    </section>
  );
}
