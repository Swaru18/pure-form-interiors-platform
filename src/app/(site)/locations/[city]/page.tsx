import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { Reveal } from "@/components/motion/reveal";
import { cities } from "@/content/catalog";
import { getServices } from "@/lib/data";

type Props = { params: Promise<{ city: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return cities.map((c) => ({ city: c.slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city } = await params;
  const c = cities.find((x) => x.slug === city);
  return c ? { title: `Interior design in ${c.name}`, description: c.intro } : {};
}

export default async function City({ params }: Props) {
  const { city } = await params;
  const c = cities.find((x) => x.slug === city);
  if (!c) notFound();
  const services = await getServices();
  return (
    <>
      <section className="wrap pt-10 lg:pt-16">
        <h1 className="font-display text-[clamp(3.2rem,15vw,15rem)] font-black leading-[0.82] tracking-[-0.05em]">{c.name}</h1>
        <div className="relative z-[-1] -mt-[0.5vw] aspect-[4/5] sm:aspect-[21/9]"><Image src={c.image} alt="" fill priority sizes="100vw" className="object-cover" /></div>
      </section>
      <section className="wrap section grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6"><h2 className="t-section">{c.line}</h2><p className="t-sub mt-6 max-w-xl text-muted">{c.intro}</p></div>
        <ul className="lg:col-span-5 lg:col-start-8">{c.notes.map((n, i) => <li key={n} className="border-t border-line last:border-b"><Reveal delay={i * 80}><span className="block py-5 text-lg">{n}</span></Reveal></li>)}</ul>
      </section>
      <section className="bg-bg2"><div className="wrap section grid gap-12 lg:grid-cols-[1fr_1.5fr]"><h2 className="t-section">A project in {c.name}?</h2><EnquiryForm services={services.map((s) => s.title)} preset={{ city: c.name }} /></div></section>
      <nav aria-label="Other cities" className="wrap flex flex-wrap gap-x-8 gap-y-3 py-14">{cities.filter((x) => x.slug !== c.slug).map((x) => <Link key={x.slug} href={`/locations/${x.slug}`} className="t-title font-display font-extrabold tracking-tight hover:text-brand-ink">{x.name}</Link>)}</nav>
    </>
  );
}
