"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import { MARK_PATHS } from "@/components/brand/logo";
import { Magnetic } from "@/components/motion/effects";
import { ButtonLink } from "@/components/ui/button";

// A plan whose rooms are the PF monogram, with door swings and dimension lines.
const lines = ["M-14 -14H80V78H-14Z", "M-14 34H4", "M50 45H80", "M50 62V78", "M-14 34A12 12 0 0 0 -2 46", "M62 45A10 10 0 0 1 72 55V45", "M-14 88H80", "M-14 85V91", "M33 85V91", "M80 85V91", "M90 -14V78", "M87 -14H93", "M87 45H93", "M87 78H93", "M20 78A12 12 0 0 1 32 66V78"];

export function Promo() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const st = { trigger: root.current, start: "top 75%", end: "center 45%", scrub: 0.8 };
      gsap.fromTo(root.current!.querySelectorAll(".pl"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, stagger: 0.08, ease: "none", scrollTrigger: st });
      gsap.fromTo(root.current!.querySelectorAll(".pm"), { opacity: 0.12 }, { opacity: 1, stagger: 0.25, ease: "none", scrollTrigger: st });
    });
    return () => mm.revert();
  }, []);
  return (
    <section ref={root} className="relative overflow-hidden bg-oxblood text-cream">
      <div className="wrap grid items-center gap-12 py-20 lg:min-h-[46rem] lg:grid-cols-[1.35fr_1fr] lg:py-28">
        <div className="relative z-10">
          <h2 className="text-[clamp(2.7rem,7.2vw,7.5rem)] font-black leading-[0.9] tracking-[-0.045em]">Let’s make room for something beautiful.</h2>
          <div className="mt-9 flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-10">
            <Magnetic><ButtonLink href="/consultation" tone="light" className="min-h-16! px-9! text-lg!">Book a consultation</ButtonLink></Magnetic>
            <p className="t-sub max-w-xs">Bring a floor plan, a photograph, or only an idea. We will begin there.</p>
          </div>
        </div>
        <svg viewBox="-20 -22 122 122" className="mx-auto w-full max-w-md lg:max-w-none lg:scale-110" aria-hidden>
          <g fill="none" stroke="#b69a6c" strokeWidth="0.8">{lines.map((d) => <path key={d} d={d} pathLength={1} strokeDasharray="1" className="pl" />)}</g>
          <g fill="#f1e9df">{MARK_PATHS.map((d, i) => <path key={d} d={d} className="pm" fill={i === 1 ? "#b65c43" : undefined} />)}</g>
        </svg>
      </div>
    </section>
  );
}
