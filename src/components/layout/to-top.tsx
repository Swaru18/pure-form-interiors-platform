"use client";

import { ArrowUp } from "lucide-react";

export function ToTop() {
  return (
    <button type="button" aria-label="Back to top" className="group relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-full border border-cream/40 transition-colors hover:bg-cream hover:text-deep"
      onClick={() => window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}>
      <ArrowUp aria-hidden className="col-start-1 row-start-1 size-6 transition-[translate] duration-500 ease-form group-hover:-translate-y-14" />
      <ArrowUp aria-hidden className="col-start-1 row-start-1 size-6 translate-y-14 transition-[translate] duration-500 ease-form group-hover:translate-y-0" />
    </button>
  );
}
