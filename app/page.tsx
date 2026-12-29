import type { CSSProperties } from "react";
import { DotField } from "./_components/dot-field";
import { Logo } from "./_components/logo";

function delay(seconds: number) {
  return { "--delay": `${seconds}s` } as CSSProperties;
}

/** The "+" where frame lines cross. */
function CornerMark({ className }: { className: string }) {
  return (
    <span aria-hidden className={`absolute size-[17px] ${className}`}>
      <span className="absolute inset-x-0 top-2 h-px bg-mark" />
      <span className="absolute inset-y-0 left-2 w-px bg-mark" />
    </span>
  );
}

export default function Home() {
  return (
    <div className="flex min-h-svh flex-col overflow-x-clip">
      <header className="border-b border-line">
        <div className="mx-auto flex h-[77px] max-w-[1200px] items-center justify-center px-5">
          <Logo />
        </div>
      </header>

      <div className="flex flex-1 flex-col px-4 sm:px-5">
        <div className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col border-x border-line">
          <main className="relative flex min-h-[340px] flex-1 flex-col items-center justify-center px-4 py-16 text-center">
            <DotField />
            <h1 className="relative text-[clamp(3rem,9.5vw,7.5rem)] leading-[1.1] font-medium tracking-[-0.055em]">
              <span className="reveal" style={delay(0.1)}>
                Coming
              </span>{" "}
              <span className="reveal" style={delay(0.2)}>
                soon.
              </span>
            </h1>
            <p
              className="reveal relative mt-5 max-w-[21rem] text-lg leading-[1.55] font-medium tracking-[-0.03em] text-balance text-muted"
              style={delay(0.4)}
            >
              We&apos;re building the new TechEezAI website. It will be right here.
            </p>
          </main>

          <div className="hatch relative h-[50px] border-y border-line">
            <CornerMark className="-top-[9px] -left-[9px]" />
            <CornerMark className="-top-[9px] -right-[9px]" />
            <CornerMark className="-bottom-[9px] -left-[9px]" />
            <CornerMark className="-right-[9px] -bottom-[9px]" />
          </div>

          <footer className="flex h-[72px] items-center justify-center text-sm font-medium tracking-[-0.03em] text-muted">
            © TechEezAI
          </footer>
        </div>
      </div>
    </div>
  );
}
