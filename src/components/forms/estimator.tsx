"use client";

import { motion } from "motion/react";
import { useState } from "react";
import type { Rate } from "@/lib/data";
import { inr, words } from "@/lib/format";

/** Works only from rates an administrator has published. */
export function Estimator({ rates }: { rates: Rate[] }) {
  const cats = [...new Set(rates.map((r) => r.category))];
  const [cat, setCat] = useState(cats[0]);
  const [area, setArea] = useState(1000);
  const options = rates.filter((r) => r.category === cat);
  return (
    <div className="bg-oxblood p-6 text-cream sm:p-10 lg:p-14">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Kind of space">
        {cats.map((c) => <button key={c} type="button" aria-pressed={c === cat} onClick={() => setCat(c)} className={`min-h-12 px-5 font-semibold transition-colors ${c === cat ? "bg-cream text-deep" : "bg-deep hover:bg-clay"}`}>{words(c)}</button>)}
      </div>
      <label className="mt-8 block font-semibold" htmlFor="est-area">Area: <output className="tnum font-display text-3xl font-black">{area.toLocaleString("en-IN")}</output> sq ft</label>
      <input id="est-area" type="range" min={100} max={6000} step={50} value={area} onChange={(e) => setArea(+e.target.value)} className="mt-3 h-12 w-full accent-[#b69a6c]" />
      <ul className="mt-6">
        {options.map((r) => (
          <li key={r.finish} className="grid gap-2 border-t border-cream/25 py-5 sm:grid-cols-[1fr_auto] sm:items-baseline">
            <div><h3 className="t-title">{r.finish}</h3><p className="text-cream/85">{r.description}</p></div>
            <motion.p key={`${cat}${area}`} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} className="tnum font-display text-2xl font-extrabold">{inr(r.rate_min * area)} to {inr(r.rate_max * area)}</motion.p>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-cream/85">Indicative only. Taxes, appliances and structural work are assessed separately in a quotation.</p>
    </div>
  );
}
