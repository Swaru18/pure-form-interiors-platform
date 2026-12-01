import type { Metadata } from "next";
import Image from "next/image";
import { Promo } from "@/components/home/promo";
import { Reveal } from "@/components/motion/reveal";
import { processSteps } from "@/content/catalog";

export const metadata: Metadata = { title: "Our process", description: "Six stages from discovery to handover." };

export default function Process() {
  return (
    <>
      <section className="grid lg:min-h-[40rem] lg:grid-cols-[1.4fr_1fr]">
        <div className="wrap flex flex-col justify-end py-16 lg:py-20"><h1 className="t-page">You always know what happens next.</h1><p className="t-sub mt-7 max-w-lg text-muted">Six stages. At each one it is clear what we do, what we need from you, and what you will have at the end.</p></div>
        <div className="relative min-h-80"><Image src="/images/process-room.jpg" alt="Timber cabinet and round mirror seen through a doorway" fill priority sizes="(min-width: 1024px) 42vw, 100vw" className="object-cover" /></div>
      </section>
      <ol>
        {processSteps.map((s, i) => (
          <li key={s.n} className={i % 2 ? "bg-bg2" : "bg-raised"}>
            <div className="wrap grid gap-x-12 gap-y-6 py-12 lg:grid-cols-[18rem_1fr_1fr] lg:py-20">
              <Reveal kind="side"><span className="tnum block font-display text-[clamp(5rem,12vw,12rem)] font-black leading-[0.85] tracking-tighter text-brand-ink">{s.n}</span></Reveal>
              <div><h2 className="t-section">{s.title}</h2><p className="t-sub mt-3 max-w-md">{s.text}</p></div>
              <dl className="lg:pt-3"><dt className="font-semibold">You</dt><dd className="mb-4 text-muted">{s.you}</dd><dt className="font-semibold">Pure Form</dt><dd className="text-muted">{s.us}</dd></dl>
            </div>
          </li>
        ))}
      </ol>
      <Promo />
    </>
  );
}
