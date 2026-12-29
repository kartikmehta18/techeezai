import Link from "next/link";
import { BOOKING_URL, NAV_ITEMS } from "../_lib/site";
import { ActionLink } from "./action-link";
import { BookingBar } from "./booking-bar";
import { HeaderShell } from "./header-shell";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { RollText } from "./roll-text";

export function SiteHeader() {
  return (
    <HeaderShell>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-10 focus:rounded-full focus:bg-ink focus:px-5 focus:py-2.5 focus:text-page"
      >
        Skip to main content
      </a>

      <BookingBar />

      {/* The three columns line up with the Control Panel below. */}
      <div className="px-4 sm:px-5">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between border-x border-line md:grid md:h-[72px] md:grid-cols-[1fr_auto_1fr] lg:grid-cols-[1fr_2fr_1fr]">
          <Link href="/" aria-label="Techeez home" className="ml-4 flex h-11 items-center justify-self-start md:ml-5">
            <Logo />
          </Link>

          <nav
            aria-label="Main"
            className="hidden h-full items-center justify-center border-line md:flex lg:border-x"
          >
            <ul className="flex">
              {NAV_ITEMS.map((item) => (
                <li key={item.label}>
                  <ActionLink href={item.href} className="nav-link">
                    {item.label}
                  </ActionLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-1 pr-1.5 md:justify-self-end md:pr-4">
            <ActionLink
              href={BOOKING_URL}
              className="flex h-10 items-center rounded-full bg-ink px-4 text-sm font-medium tracking-[-0.03em] text-page transition-colors hover:bg-ink-dim max-[359px]:hidden md:h-11 lg:text-[15px]"
            >
              <span className="lg:hidden">
                <RollText>Book a review</RollText>
              </span>
              <span className="hidden lg:block">
                <RollText>Book a free process review</RollText>
              </span>
            </ActionLink>
            <MobileMenu />
          </div>
        </div>
      </div>
    </HeaderShell>
  );
}
