import Link from "next/link";
import type { ReactNode } from "react";
import { BOOKING_URL, NAV_ITEMS, VISUALEEZ_URL } from "../_lib/site";
import { DotIcon } from "./dot-icon";
import { Logo } from "./logo";
import { PixelWord } from "./pixel-word";

const link =
  "inline-flex min-h-11 items-center gap-2.5 text-[17px] tracking-[-0.03em] text-ink transition-colors hover:text-muted";

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="border-line px-5 py-8 max-md:border-t md:border-l lg:px-8 lg:py-12">
      <h3 className="mb-3 text-[15px] text-muted">{title}</h3>
      {children}
    </div>
  );
}

/** Only links that lead somewhere today. */
export function SiteFooter() {
  return (
    <footer className="font-medium tracking-[-0.02em]">
      <h2 className="sr-only">More from Techeez</h2>
      <div className="grid md:grid-cols-[1.2fr_1fr_1fr] lg:grid-cols-[2fr_1fr_1fr]">
        <div className="px-5 py-8 lg:px-6 lg:py-12">
          <Link href="/" aria-label="Techeez home" className="inline-flex h-11 items-center">
            <Logo />
          </Link>
          <p className="mt-4 max-w-[17em] text-xl leading-snug tracking-[-0.04em] text-muted lg:text-2xl lg:leading-snug">
            <span className="text-ink">Custom AI apps for your routine work.</span> You stay in control.
          </p>
        </div>

        <Group title="Explore">
          <ul className="max-md:grid max-md:grid-cols-2">
            {NAV_ITEMS.map(({ label, href }) => (
              <li key={href}>
                <Link href={href} className={link}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </Group>

        <Group title="Start here">
          <ul>
            <li>
              <Link href={BOOKING_URL} className={link}>
                Book a free review
              </Link>
            </li>
            <li>
              <a href={VISUALEEZ_URL} target="_blank" rel="noopener" className={link}>
                Try Visualeez
                <DotIcon glyph="out" className="size-2.5" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          </ul>
        </Group>
      </div>

      <div className="relative aspect-[3.6] overflow-clip border-y border-line bg-panel md:aspect-[4.2]">
        <PixelWord>Techeez</PixelWord>
      </div>

      <div className="flex items-center justify-between px-5 py-3 text-[15px] text-muted lg:px-6">
        <p>© Techeez</p>
        <a
          href="#top"
          className="inline-flex min-h-11 items-center gap-2.5 transition-colors hover:text-ink"
        >
          Back to top
          <DotIcon glyph="up" className="size-3" />
        </a>
      </div>
    </footer>
  );
}
