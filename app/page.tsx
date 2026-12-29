import { NotOpenNote } from "./_components/action-link";
import { ControlPanel } from "./_components/control-panel";
import { CornerMark } from "./_components/corner-mark";
import { Hero } from "./_components/hero";
import { SiteHeader } from "./_components/site-header";

export default function Home() {
  return (
    <div className="flex min-h-svh flex-col overflow-x-clip">
      <SiteHeader />

      <div className="flex flex-1 flex-col px-4 sm:px-5">
        <div className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col border-x border-line">
          <main id="main" tabIndex={-1} className="flex-1 outline-none">
            <Hero />
            <ControlPanel />
          </main>

          <div className="hatch relative h-[50px] border-y border-line">
            <CornerMark className="-top-[9px] -left-[9px]" />
            <CornerMark className="-top-[9px] -right-[9px]" />
            <CornerMark className="-bottom-[9px] -left-[9px]" />
            <CornerMark className="-right-[9px] -bottom-[9px]" />
          </div>

          <footer className="flex h-[72px] items-center justify-center text-sm font-medium tracking-[-0.03em] text-muted">
            © Techeez
          </footer>
        </div>
      </div>

      <NotOpenNote />
    </div>
  );
}
