import { ControlPanel } from "./_components/control-panel";
import { Hero } from "./_components/hero";
import { InControl } from "./_components/in-control";
import { Problem } from "./_components/problem";
import { WhatWeBuild } from "./_components/what-we-build";

export default function Home() {
  return (
    <>
      <Hero />
      <ControlPanel />
      <Problem />
      <WhatWeBuild />
      <InControl />
    </>
  );
}
