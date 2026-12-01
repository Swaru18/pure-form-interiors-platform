"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

export function Testimonials({ items }: { items: { author_name: string; context: string; quote: string }[] }) {
  const [i, set] = useState(0);
  const t = items[i];
  return (
    <section className="section wrap overflow-hidden" aria-label="Client feedback">
      <AnimatePresence mode="wait" initial={false}>
        <motion.figure key={i} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.35 }} className="max-w-6xl">
          <blockquote className="font-display text-[clamp(1.7rem,3.8vw,3.6rem)] font-extrabold leading-[1.06] tracking-tight">{t.quote}</blockquote>
          <figcaption className="mt-8 text-muted"><span className="font-semibold text-ink">{t.author_name}</span>{t.context && `, ${t.context}`}</figcaption>
        </motion.figure>
      </AnimatePresence>
      {items.length > 1 && (
        <div className="mt-8 flex gap-1">
          <button type="button" aria-label="Previous" onClick={() => set((i - 1 + items.length) % items.length)} className="grid size-12 place-items-center bg-bg2 hover:bg-oxblood hover:text-cream"><ArrowLeft className="size-5" /></button>
          <button type="button" aria-label="Next" onClick={() => set((i + 1) % items.length)} className="grid size-12 place-items-center bg-bg2 hover:bg-oxblood hover:text-cream"><ArrowRight className="size-5" /></button>
        </div>
      )}
    </section>
  );
}
