import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Parallax } from "@/components/motion/effects";
import { Gallery } from "@/components/portfolio/gallery";
import { ProjectTile } from "@/components/portfolio/project-tile";
import { ButtonLink } from "@/components/ui/button";
import { getPortfolio } from "@/lib/data";
import { words } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };
export async function generateStaticParams() { return (await getPortfolio()).map(({ slug }) => ({ slug })); }
const find = async (p: Props["params"]) => { const { slug } = await p; return (await getPortfolio()).find((x) => x.slug === slug); };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await find(params);
  return p ? { title: p.title, description: p.summary, openGraph: { images: [p.cover_url] } } : {};
}

export default async function ProjectPage({ params }: Props) {
  const p = await find(params);
  if (!p) notFound();
  const all = await getPortfolio();
  const others = all.filter((x) => x.slug !== p.slug).sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category)).slice(0, 2);
  const facts = ([["Category", words(p.category)], ["Property", p.property_type], ["Style", p.style], ["City", p.city], ["Area", p.area_sqft && `${p.area_sqft.toLocaleString("en-IN")} sq ft`]] as const).filter((f) => f[1]);
  const hero = p.images.find((i) => i.url === p.cover_url);
  const rest = p.images.filter((i) => i.url !== p.cover_url);
  return (
    <article>
      <section className="relative isolate flex min-h-[78svh] flex-col justify-end overflow-hidden bg-deep text-cream">
        <Parallax className="absolute! inset-0 -z-10"><Image src={p.cover_url} alt={hero?.alt ?? p.title} fill priority sizes="100vw" className="object-cover" /></Parallax>
        <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-[#1b1010]/90 via-[#1b1010]/20 to-transparent" />
        <div className="wrap pb-10 lg:pb-14">
          {p.kind === "inspiration" && <p className="inline-block bg-oxblood px-3.5 py-2 text-[0.82rem] font-semibold">Design inspiration, not a completed client project</p>}
          <h1 className="t-hero mt-5">{p.title}</h1>
          <p className="t-sub mt-4 max-w-xl">{p.summary}</p>
        </div>
      </section>
      <section className="wrap section grid gap-12 lg:grid-cols-12">
        <dl className="lg:col-span-4">{facts.map(([k, v]) => <div key={k} className="flex justify-between gap-6 border-t border-line py-3.5 last:border-b"><dt className="text-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
        <p className="t-title font-display font-extrabold tracking-tight lg:col-span-7 lg:col-start-6">{p.body}</p>
      </section>
      {rest.length > 0 && <section aria-label="Gallery" className="wrap"><Gallery images={rest.concat(hero ?? [])} title={p.title} /></section>}
      <section className="wrap section">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6"><h2 className="t-section">Related.</h2><ButtonLink href="/consultation">Plan something like this</ButtonLink></div>
        <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr] lg:gap-6">{others.map((o, i) => <ProjectTile key={o.slug} p={o} n={i + 1} ratio="aspect-[4/5] sm:aspect-[16/11] lg:aspect-auto lg:h-[34rem]" sizes="(min-width: 1024px) 58vw, 100vw" />)}</div>
      </section>
    </article>
  );
}
