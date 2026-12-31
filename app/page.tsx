import { ControlPanel } from "./_components/control-panel";
import { FinalCall } from "./_components/final-call";
import { Hero } from "./_components/hero";
// import { InControl } from "./_components/in-control";
import { Problem } from "./_components/problem";
import { Proof } from "./_components/proof";
import { Questions } from "./_components/questions";
import { WhatWeBuild } from "./_components/what-we-build";
import { WhyTecheez } from "./_components/why-techeez";
import { WhoItIsFor } from "./_components/who-it-is-for";

export default function Home() {
  return (
    <>
      <Hero />
      <ControlPanel />
      <Problem />
      <WhatWeBuild />
      {/* <InControl /> */}
      <WhoItIsFor />
      <Proof />
      <WhyTecheez />
      <Questions />
      <FinalCall />
    </>
  );
}
