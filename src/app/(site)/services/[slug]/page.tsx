import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { Parallax } from "@/components/motion/effects";
import { Reveal } from "@/components/motion/reveal";
import { getServices } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };
export async function generateStaticParams() { return (await getServices()).map(({ slug }) => ({ slug })); }
const find = async (p: Props["params"]) => { const { slug } = await p; return (await getServices()).find((s) => s.slug === slug); };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await find(params);
  return s ? { title: s.title, description: s.summary, openGraph: { images: [s.image_url] } } : {};
}

export default async function Service({ params }: Props) {
  const s = await find(params);
  if (!s) notFound();
  const all = await getServices();
  return (
    <>
      <section className="grid lg:min-h-[44rem] lg:grid-cols-[1fr_1.2fr]">
        <div className="flex flex-col justify-end bg-oxblood px-[clamp(1.25rem,4vw,4.5rem)] pb-14 pt-16 text-cream lg:pb-20">
          <p className="font-semibold text-cream/85">{s.category === "commercial" ? "For business" : "For homes"}</p>
          <h1 className="mt-4 text-[clamp(2.6rem,5.6vw,5.5rem)] font-black leading-[0.94]">{s.title}</h1>
          <p className="t-sub mt-6 max-w-md">{s.summary}</p>
        </div>
        <Parallax className="min-h-80"><Image src={s.image_url} alt="" fill priority sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" /></Parallax>
      </section>
      <section className="wrap section grid gap-14 lg:grid-cols-12">
        <p className="t-title font-display font-extrabold tracking-tight lg:col-span-6">{s.body}</p>
        <div className="lg:col-span-5 lg:col-start-8">
          <h2 className="text-xl font-semibold tracking-normal">Included</h2>
          <ul className="mt-4">{s.inclusions.map((x, i) => <li key={x} className="border-t border-line last:border-b"><Reveal delay={i * 50}><span className="block py-4">{x}</span></Reveal></li>)}</ul>
        </div>
      </section>
      <section className="bg-bg2"><div className="wrap section grid gap-12 lg:grid-cols-[1fr_1.5fr]">
        <div><h2 className="t-section">Ask about {s.title.toLowerCase()}.</h2><p className="mt-5 max-w-sm text-muted">Prefer to talk? <Link href="/consultation" className="link">Book a consultation</Link> instead.</p></div>
        <EnquiryForm services={all.map((x) => x.title)} source="service" preset={{ service: s.title }} />
      </div></section>
      <nav aria-label="Other services" className="wrap py-14"><ul className="flex flex-wrap gap-x-8 gap-y-3">
        {all.filter((x) => x.slug !== s.slug).map((x) => <li key={x.slug}><Link href={`/services/${x.slug}`} className="t-title font-display font-extrabold tracking-tight transition-colors hover:text-brand-ink">{x.title}</Link></li>)}
      </ul></nav>
    </>
  );
}
