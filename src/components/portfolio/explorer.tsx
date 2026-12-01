"use client";

import { Search } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useDeferredValue, useState } from "react";
import { words } from "@/lib/format";
import { CursorZone } from "./cursor-zone";
import { ProjectTile, type TileProject } from "./project-tile";

// Repeating editorial rhythm rather than an even grid.
const rhythm = [
  { span: "lg:col-span-7", ratio: "aspect-[4/5] sm:aspect-[16/11] lg:aspect-[7/5.6]", sizes: "(min-width: 1024px) 58vw, 100vw" },
  { span: "lg:col-span-5", ratio: "aspect-[4/5] sm:aspect-[16/11] lg:aspect-[5/5.7]", sizes: "(min-width: 1024px) 42vw, 100vw" },
  { span: "lg:col-span-4", ratio: "aspect-[4/5] sm:aspect-[16/11] lg:aspect-[4/5]", sizes: "(min-width: 1024px) 33vw, 100vw" },
  { span: "lg:col-span-8", ratio: "aspect-[4/5] sm:aspect-[16/11] lg:aspect-[8/4.92]", sizes: "(min-width: 1024px) 66vw, 100vw" },
];

export function Explorer({ projects }: { projects: TileProject[] }) {
  const [cat, setCat] = useState("all");
  const [style, setStyle] = useState("");
  const [q, setQ] = useState("");
  const needle = useDeferredValue(q).trim().toLowerCase();
  const shown = projects.filter((p) => (cat === "all" || p.category === cat) && (!style || p.style === style)
    && (!needle || [p.title, p.property_type, p.style, p.city ?? ""].join(" ").toLowerCase().includes(needle)));
  const cats = ["all", ...new Set(projects.map((p) => p.category))];
  return (
    <div>
      <div className="flex flex-col gap-5 border-y border-line py-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="-mx-1 flex gap-1 overflow-x-auto px-1" role="group" aria-label="Category">
          {cats.map((c) => (
            <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={`relative min-h-12 shrink-0 px-5 font-semibold transition-colors ${cat === c ? "text-cream" : "hover:text-brand-ink"}`}>
              {cat === c && <motion.span layoutId="cat" className="absolute inset-0 bg-oxblood" transition={{ type: "spring", stiffness: 400, damping: 36 }} />}
              <span className="relative">{c === "all" ? "All" : words(c)}</span>
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-5 lg:w-[28rem]">
          <label><span className="sr-only">Style</span>
            <select className="field" value={style} onChange={(e) => setStyle(e.target.value)}><option value="">Every style</option>{[...new Set(projects.map((p) => p.style))].sort().map((s) => <option key={s}>{s}</option>)}</select></label>
          <label className="relative"><span className="sr-only">Search projects</span><Search aria-hidden className="absolute right-1 top-3.5 size-5 text-muted" /><input type="search" placeholder="Search" className="field pr-8 placeholder:text-muted" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        </div>
      </div>
      <p role="status" className="py-4 text-muted">{shown.length} {shown.length === 1 ? "result" : "results"}</p>
      <CursorZone>
        <div className="grid items-start gap-4 lg:grid-cols-12 lg:gap-6">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((p, i) => {
              const r = rhythm[i % 4];
              return <motion.div key={p.slug} layout className={r.span} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.4 }}><ProjectTile p={p} n={i + 1} ratio={r.ratio} sizes={r.sizes} /></motion.div>;
            })}
          </AnimatePresence>
        </div>
      </CursorZone>
      {shown.length === 0 && <p className="t-sub py-16">Nothing matches. Clear the search or choose another category.</p>}
    </div>
  );
}
