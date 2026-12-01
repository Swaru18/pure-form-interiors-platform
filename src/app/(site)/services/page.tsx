import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Promo } from "@/components/home/promo";
import { Reveal } from "@/components/motion/reveal";
import { getServices } from "@/lib/data";

export const metadata: Metadata = { title: "Services", description: "Residential, commercial and modular interiors, renovation and space planning." };

export default async function Services() {
  const services = await getServices();
  return (
    <>
      <div className="wrap pb-14 pt-14 lg:pt-20"><h1 className="t-page max-w-6xl">Take the whole house, or just the kitchen.</h1></div>
      {services.map((s, i) => (
        <section key={s.slug} className={i % 2 ? "bg-bg2" : ""}>
          <Link href={`/services/${s.slug}`} className={`group grid lg:min-h-[36rem] ${i % 2 ? "lg:grid-cols-[1fr_1.35fr]" : "lg:grid-cols-[1.35fr_1fr]"}`}>
            <Reveal kind="side" className={`relative min-h-72 overflow-hidden sm:min-h-96 ${i % 2 ? "lg:order-2" : ""}`}>
              <div className="absolute inset-0"><Image src={s.image_url} alt="" fill sizes="(min-width: 1024px) 58vw, 100vw" priority={i === 0} className="object-cover transition-[scale] duration-1000 ease-form group-hover:scale-105" /></div>
            </Reveal>
            <div className="flex flex-col justify-center px-[clamp(1.25rem,4vw,4.5rem)] py-12">
              <h2 className="t-section transition-[color,translate] duration-500 ease-form group-hover:translate-x-2 group-hover:text-brand-ink">{s.title}</h2>
              <p className="t-sub mt-4 max-w-md text-muted">{s.summary}</p>
              <span className="link mt-8 self-start font-semibold">See what is included</span>
            </div>
          </Link>
        </section>
      ))}
      <Promo />
    </>
  );
}
