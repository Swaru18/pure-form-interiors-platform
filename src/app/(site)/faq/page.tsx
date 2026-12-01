import type { Metadata } from "next";
import Image from "next/image";
import { Accordion } from "@/components/ui/accordion";
import { ButtonLink } from "@/components/ui/button";
import { getFaqs } from "@/lib/data";

export const metadata: Metadata = { title: "Questions", description: "Answers about starting, designing, costing and delivering an interior project." };

export default async function Faq() {
  const faqs = await getFaqs();
  return (
    <div className="wrap grid gap-x-16 gap-y-12 pb-24 pt-14 lg:grid-cols-[1fr_1.5fr] lg:pt-20">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <h1 className="t-page">Good questions.</h1>
        <div className="relative mt-8 hidden aspect-[16/10] lg:block"><Image src="/images/faq-shelf.jpg" alt="" fill sizes="38vw" className="object-cover" /></div>
        <ButtonLink href="/contact" className="mt-8">Ask another</ButtonLink>
      </div>
      <div className="space-y-14">
        {[...new Set(faqs.map((f) => f.topic))].map((t) => <section key={t}><h2 className="t-title mb-5">{t}</h2><Accordion items={faqs.filter((f) => f.topic === t)} /></section>)}
      </div>
    </div>
  );
}
