"use client";

import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";

const list = [
  { n: "01", title: "Residential interiors", text: "Homes with a plan behind them.", href: "/services/residential-interiors", img: "/images/collection-residential.jpg", alt: "Living room opening to a timber deck at dusk", cls: "lg:col-span-7 lg:row-span-2", ratio: "aspect-[4/5] sm:aspect-[16/11] lg:aspect-auto lg:h-full", clip: "inset(3.5% 0 0 3.5%)" },
  { n: "02", title: "Commercial spaces", text: "Built to work a full day.", href: "/services/commercial-interiors", img: "/images/collection-commercial.jpg", alt: "Loft office with a curved ceiling and pink chairs", cls: "lg:col-span-5", ratio: "aspect-[4/3] lg:aspect-[16/10]", clip: "inset(0 5% 5% 0)" },
  { n: "03", title: "Modern renovations", text: "Keep the history. Change the life.", href: "/services/renovation", img: "/images/collection-renovation.jpg", alt: "Dark green kitchen with open timber shelves", cls: "lg:col-span-4 lg:col-start-9", ratio: "aspect-[4/5]", clip: "inset(5% 5% 0 0)" },
];
const t = { duration: 0.6, ease: [0.22, 0.8, 0.18, 1] as const };

export function Collections() {
  return (
    <div className="grid gap-x-6 gap-y-12 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-14">
      {list.map((c) => (
        <motion.div key={c.n} className={c.cls} initial="rest" whileHover="on" whileFocus="on" whileTap="tap" animate="rest">
          <Link href={c.href} className="flex h-full flex-col">
            <div className={`relative flex-1 overflow-hidden bg-oxblood ${c.ratio}`}>
              <motion.div className="absolute inset-0" variants={{ rest: { clipPath: "inset(0 0 0 0)" }, on: { clipPath: c.clip }, tap: { clipPath: c.clip } }} transition={t}>
                <motion.div className="absolute inset-0" variants={{ rest: { scale: 1 }, on: { scale: 1.06 }, tap: { scale: 1.03 } }} transition={{ ...t, duration: 1 }}>
                  <Image src={c.img} alt={c.alt} fill sizes="(min-width: 1024px) 58vw, 100vw" className="object-cover" />
                </motion.div>
              </motion.div>
              <motion.span className="tnum absolute left-0 top-0 bg-oxblood px-5 py-3 font-display text-2xl font-black text-cream" variants={{ rest: { x: 0 }, on: { x: 6 }, tap: { x: 6 } }} transition={t}>{c.n}</motion.span>
            </div>
            <div className="mt-5 flex items-start justify-between gap-4">
              <motion.div variants={{ rest: { x: 0 }, on: { x: 10 }, tap: { x: 4 } }} transition={t}>
                <h3 className="t-title">{c.title}</h3>
                <p className="mt-2 text-muted">{c.text}</p>
              </motion.div>
              <motion.span aria-hidden className="grid size-14 shrink-0 place-items-center rounded-full bg-oxblood text-cream" variants={{ rest: { rotate: 0, scale: 1 }, on: { rotate: -45, scale: 1.1 }, tap: { scale: 0.92 } }} transition={t}><ArrowRight className="size-5" /></motion.span>
            </div>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}
