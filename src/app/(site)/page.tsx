import type { Metadata } from "next";
import Image from "next/image";
import { Collections } from "@/components/home/collections";
import { Hero } from "@/components/home/hero";
import { ProcessTrack } from "@/components/home/process-track";
import { Promo } from "@/components/home/promo";
import { ServiceStage } from "@/components/home/service-stage";
import { Testimonials } from "@/components/home/testimonials";
import { Parallax } from "@/components/motion/effects";
import { Reveal, RevealWords } from "@/components/motion/reveal";
import { CursorZone } from "@/components/portfolio/cursor-zone";
import { ProjectTile } from "@/components/portfolio/project-tile";
import { ButtonLink } from "@/components/ui/button";
import { getPortfolio, getServices, getTestimonials } from "@/lib/data";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const [projects, services, testimonials] = await Promise.all([getPortfolio(), getServices(), getTestimonials()]);
  const ranked = [...projects].sort((a, b) => Number(a.kind === "inspiration") - Number(b.kind === "inspiration") || Number(b.is_featured) - Number(a.is_featured));
  const [lead, ...rest] = ranked.slice(0, 3);
  const onlyConcepts = ranked.slice(0, 3).every((p) => p.kind === "inspiration");
  return (
    <>
      <Hero />

      <section className="wrap section grid items-end gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <RevealWords className="t-section" text="A good interior begins with a plan, and a plan begins with how you live." />
          <Reveal className="mt-8 grid gap-6 sm:grid-cols-[auto_1fr] sm:items-center lg:ml-[16.66%]">
            <p className="t-sub max-w-xl text-muted">Pure Form Interiors designs homes and workplaces across Maharashtra. We settle layout, light and storage first, so every finish that follows has a reason to be there.</p>
          </Reveal>
        </div>
        <Reveal kind="mask" className="lg:col-span-4">
          <div className="relative aspect-[4/5]"><Image src="/images/intro-sideboard.jpg" alt="Cane and timber sideboard under a round mirror against an olive wall" fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover" /></div>
        </Reveal>
      </section>

      <section className="bg-bg2"><div className="wrap section">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6 lg:mb-16">
          <div>
            <p className="font-semibold text-brand-ink">Discover our collection</p>
            <RevealWords className="t-section mt-3 max-w-4xl" text="Three ways in. One way of thinking." />
          </div>
          <ButtonLink href="/services" tone="outline">View all services</ButtonLink>
        </div>
        <Collections />
      </div></section>

      {lead && (
        <section className="wrap section">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <RevealWords className="t-section" text={onlyConcepts ? "Ideas we keep returning to." : "Featured projects."} />
            <ButtonLink href="/projects" tone="outline">{onlyConcepts ? "All inspiration" : "All projects"}</ButtonLink>
          </div>
          {onlyConcepts && <p className="mb-10 max-w-2xl text-muted">These are design inspiration studies using licensed photography. Completed client projects appear here once each client has approved publication.</p>}
          <CursorZone>
            <div className="grid gap-4 lg:grid-cols-12 lg:gap-6">
              <ProjectTile p={lead} n={1} big className="lg:col-span-8 lg:row-span-2" ratio="aspect-[4/5] sm:aspect-[16/11] lg:aspect-auto lg:h-full" sizes="(min-width: 1024px) 66vw, 100vw" />
              {rest.map((p, i) => <ProjectTile key={p.slug} p={p} n={i + 2} className="lg:col-span-4" ratio="aspect-[4/4.4]" sizes="(min-width: 1024px) 33vw, 100vw" />)}
            </div>
          </CursorZone>
        </section>
      )}

      <section className="bg-deep text-cream" data-theme="dark"><div className="wrap section">
        <RevealWords className="t-section mb-10 max-w-3xl lg:mb-14" text="What we can do for your space." />
        <ServiceStage services={services} />
      </div></section>

      <section className="grid lg:grid-cols-2">
        <Parallax className="min-h-[26rem] lg:min-h-[52rem]"><Image src="/images/detail-textile.jpg" alt="Rust and striped linen cushions against a timber headboard" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" /></Parallax>
        <div className="flex flex-col justify-center bg-raised px-[clamp(1.25rem,5vw,6rem)] py-20">
          <RevealWords className="t-section" text="Form is what is left when nothing is in the way." />
          <dl className="mt-10 space-y-7">
            {[["Plan before palette", "Circulation, storage and light are settled before a single finish is chosen."], ["Materials that age well", "Timber, stone, lime and linen, chosen for how they will look in ten years."], ["Everything written down", "Drawings, itemised quotations and milestones you can return to at any time."]].map(([t, d], i) => (
              <Reveal key={t} delay={i * 90}><dt className="text-xl font-semibold">{t}</dt><dd className="mt-1 max-w-md text-muted">{d}</dd></Reveal>
            ))}
          </dl>
        </div>
      </section>

      <section aria-label="Our process"><ProcessTrack heading="Six stages from first call to front door." /></section>
      <Promo />
      {testimonials.length > 0 && <Testimonials items={testimonials} />}
    </>
  );
}
