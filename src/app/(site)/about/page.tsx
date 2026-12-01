import type { Metadata } from "next";
import Image from "next/image";
import { Mark } from "@/components/brand/logo";
import { Promo } from "@/components/home/promo";
import { Parallax } from "@/components/motion/effects";
import { Reveal, RevealWords } from "@/components/motion/reveal";

export const metadata: Metadata = { title: "About", description: "How Pure Form Interiors thinks about homes and workplaces." };

export default function About() {
  return (
    <>
      <section className="relative overflow-hidden">
        <Mark className="absolute -right-[4vw] top-0 hidden h-[44rem] w-auto text-bg2 lg:block" />
        <div className="wrap relative pb-16 pt-14 lg:pb-24 lg:pt-24">
          <h1 className="t-page max-w-5xl">The name is the method.</h1>
          <p className="t-sub mt-8 max-w-xl text-muted">A form is pure when it needs nothing added to explain it. We look for the layout that makes a room obvious, then give it warmth.</p>
        </div>
      </section>
      <Parallax className="h-[60svh] min-h-96"><Image src="/images/about-living.jpg" alt="Living room washed in afternoon light with tan leather seating and framed drawings" fill priority sizes="100vw" className="object-cover" /></Parallax>
      <section className="wrap section grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6"><RevealWords className="t-section" text="Interior architecture first. Decoration second." /></div>
        <div className="space-y-6 lg:col-span-5 lg:col-start-8">
          <Reveal><p className="t-sub">Most problems people describe as style turn out to be problems of plan: a door in the wrong place, a kitchen with nowhere to put things down, a sofa facing away from the light.</p></Reveal>
          <Reveal><p className="text-muted">So we begin with measurements and habits. Once the plan is right, materials have an easier job. They can be few, honest and well made, and the room can hold the things you already love.</p></Reveal>
          <Reveal><p className="text-muted">We design for homeowners, renovators and businesses in Pune, Mumbai, Thane, Navi Mumbai, Nashik and Nagpur.</p></Reveal>
        </div>
      </section>
      <section className="bg-deep text-cream"><div className="wrap grid gap-10 py-20 lg:grid-cols-[1fr_1.2fr] lg:items-center lg:py-28">
        <Reveal kind="side"><div className="relative aspect-[4/3]"><Image src="/images/about-morning.jpg" alt="Low bed beside timber folding doors in morning light" fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" /></div></Reveal>
        <div className="lg:pl-12">
          <h2 className="t-section">What you can hold us to.</h2>
          <ul className="mt-8">{["You see the plan before you see a price.", "Every quotation is itemised, and you can ask for it to be revised.", "Your drawings, documents and progress live in your account.", "Nothing about your home is published without your approval."].map((t) => <li key={t} className="border-t border-cream/25 py-4 text-lg">{t}</li>)}</ul>
        </div>
      </div></section>
      <Promo />
    </>
  );
}
