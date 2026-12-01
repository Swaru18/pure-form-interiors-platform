"use client";

import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import type { ProjectContent } from "@/content/catalog";

const t = { duration: 0.55, ease: [0.22, 0.8, 0.18, 1] as const };
export type TileProject = Pick<ProjectContent, "slug" | "title" | "kind" | "category" | "property_type" | "style" | "city" | "cover_url" | "images">;

export function ProjectTile({ p, n, className = "", ratio, sizes, big }: { p: TileProject; n: number; className?: string; ratio: string; sizes: string; big?: boolean }) {
  const alt = p.images.find((i) => i.url === p.cover_url)?.alt ?? p.title;
  return (
    <motion.article className={`group relative ${className}`} initial="rest" animate="rest" whileHover="on" whileFocus="on" whileTap="tap"
      variants={{ rest: { y: 0, boxShadow: "0 0 0 0 rgb(32 20 20 / 0)" }, on: { y: -8, boxShadow: "0 28px 50px -24px rgb(32 20 20 / 0.6)" }, tap: { y: -2 } }} transition={t}>
      <Link href={`/projects/${p.slug}`} data-cursor="View project" className={`relative block w-full overflow-hidden bg-deep text-cream ${ratio}`}>
        <motion.div className="absolute inset-0" variants={{ rest: { scale: 1 }, on: { scale: 1.06 }, tap: { scale: 1.03 } }} transition={{ ...t, duration: 1.1 }}>
          <Image src={p.cover_url} alt={alt} fill sizes={sizes} className="object-cover" />
        </motion.div>
        <div aria-hidden className="absolute inset-0 bg-linear-to-t from-[#1b1010]/90 via-[#1b1010]/25 via-45% to-transparent" />
        <motion.div aria-hidden className="absolute inset-0 bg-deep" variants={{ rest: { opacity: 0 }, on: { opacity: 0.38 }, tap: { opacity: 0.3 } }} transition={t} />
        <motion.span className="label absolute left-0 top-0 bg-oxblood px-3.5 py-2" variants={{ rest: { paddingLeft: 14 }, on: { paddingLeft: 24 }, tap: { paddingLeft: 24 } }} transition={t}>
          {p.kind === "inspiration" ? "Design inspiration" : p.city ?? p.property_type}
        </motion.span>
        <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-7">
          <motion.span className="block" variants={{ rest: { y: 0 }, on: { y: -10 }, tap: { y: -4 } }} transition={t}>
            <span className="tnum label block text-cream/85">{String(n).padStart(2, "0")}</span>
            <span role="heading" aria-level={3} className={`mt-1 block font-display font-black leading-[0.98] tracking-tight ${big ? "text-[clamp(2rem,4.4vw,4.25rem)]" : "text-[clamp(1.7rem,2.4vw,2.5rem)]"}`}>{p.title}</span>
            <span className="mt-2 block text-[0.94rem] text-cream/90">{p.property_type}, {p.style.toLowerCase()}</span>
          </motion.span>
          <motion.span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-full border border-cream/70 sm:size-14"
            variants={{ rest: { x: 0, backgroundColor: "rgba(241,233,223,0)", color: "#f1e9df" }, on: { x: -6, backgroundColor: "rgba(241,233,223,1)", color: "#451c24" }, tap: { x: -2 } }} transition={t}><ArrowRight className="size-5" /></motion.span>
        </span>
      </Link>
    </motion.article>
  );
}
