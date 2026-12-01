import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { cities } from "@/content/catalog";

export const metadata: Metadata = { title: "Locations", description: "Interior design in Pune, Mumbai, Thane, Navi Mumbai, Nashik and Nagpur." };

export default function Locations() {
  return (
    <div className="wrap pb-24 pt-14 lg:pt-20">
      <h1 className="t-page max-w-5xl">Six cities. Six ways of living.</h1>
      <ul className="mt-14">
        {cities.map((c) => (
          <li key={c.slug} className="border-t border-line last:border-b">
            <Link href={`/locations/${c.slug}`} className="group grid items-center gap-x-8 gap-y-3 py-6 sm:grid-cols-[1fr_auto] lg:grid-cols-[1.2fr_1fr_16rem]">
              <span className="font-display text-[clamp(2.4rem,6vw,5.5rem)] font-black leading-none tracking-tighter transition-[color,translate] duration-500 ease-form group-hover:translate-x-3 group-hover:text-brand-ink">{c.name}</span>
              <span className="t-sub hidden text-muted lg:block">{c.line}</span>
              <span className="relative block aspect-[16/8] overflow-hidden sm:w-64"><Image src={c.image} alt="" fill sizes="(min-width: 640px) 256px, 100vw" className="object-cover transition-[scale] duration-700 ease-form group-hover:scale-110" /></span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
