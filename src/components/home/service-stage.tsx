"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

type S = { slug: string; title: string; summary: string; image_url: string };

/** Large titles drive one image stage. On touch, every service carries its own picture instead. */
export function ServiceStage({ services }: { services: S[] }) {
  const [i, set] = useState(0);
  if (!services.length) return null;
  return (
    <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
      <ul className="lg:self-center">
        {services.map((s, n) => (
          <li key={s.slug} className="border-b border-line first:border-t">
            <Link href={`/services/${s.slug}`} onMouseEnter={() => set(n)} onFocus={() => set(n)} className="group block py-5 lg:py-7">
              <span className="relative mb-4 block aspect-[16/10] overflow-hidden lg:hidden"><Image src={s.image_url} alt="" fill sizes="100vw" className="object-cover transition-[scale] duration-500 group-active:scale-105" /></span>
              <span className={`block font-display text-[clamp(1.75rem,3.4vw,3.4rem)] font-black leading-none tracking-tight transition-[color,translate] duration-500 ease-form ${n === i ? "lg:translate-x-4" : ""} ${n === i ? "lg:text-brand-ink" : ""}`}>{s.title}</span>
              <span className="mt-2 block text-muted">{s.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="relative hidden min-h-[38rem] overflow-hidden bg-deep lg:block" aria-hidden>
        <AnimatePresence initial={false}>
          <motion.div key={i} className="absolute inset-0" initial={{ clipPath: "inset(100% 0 0 0)" }} animate={{ clipPath: "inset(0% 0 0 0)" }} exit={{ opacity: 0.99 }} transition={{ duration: 0.7, ease: [0.22, 0.8, 0.18, 1] }}>
            <Image src={services[i].image_url} alt="" fill sizes="45vw" className="object-cover" />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
