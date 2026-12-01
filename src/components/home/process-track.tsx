"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import { processSteps } from "@/content/catalog";

/** Desktop: the six stages travel sideways while a line draws. Elsewhere: a plain vertical sequence. */
export function ProcessTrack({ heading }: { heading: string }) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)", () => {
      const el = track.current!;
      el.dataset.track = "on";
      const distance = () => Math.max(0, el.scrollWidth - window.innerWidth);
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "center center", end: () => `+=${distance()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true } });
      const undo = () => { delete el.dataset.track; };
      tl.to(el, { x: () => -distance(), ease: "none" }, 0).fromTo(line.current, { scaleX: 0.08 }, { scaleX: 1, ease: "none" }, 0);
      return undo;
    });
    const ro = new ResizeObserver(() => ScrollTrigger.refresh());
    ro.observe(document.body);
    return () => { ro.disconnect(); mm.revert(); };
  }, []);
  return (
    <div ref={root} className="overflow-hidden py-16 lg:py-20">
      <div className="wrap"><h2 className="t-section max-w-4xl">{heading}</h2></div>
      <ol ref={track} className="group/track wrap relative mt-10 flex flex-col lg:mt-16 lg:grid lg:grid-cols-3 lg:gap-y-14 lg:data-[track=on]:flex lg:data-[track=on]:w-max lg:data-[track=on]:max-w-none lg:data-[track=on]:flex-row">
        <span ref={line} aria-hidden className="absolute left-[clamp(1.25rem,4vw,4.5rem)] right-0 top-0 hidden h-[3px] origin-left bg-clay lg:group-data-[track=on]/track:block" />
        {processSteps.map((s) => (
          <li key={s.n} className="grid grid-cols-[4.5rem_1fr] gap-x-4 border-t border-line py-7 lg:block lg:border-0 lg:group-data-[track=on]/track:w-[25rem] lg:py-0 lg:pr-12 lg:pt-10">
            <span className="tnum font-display text-[3.2rem] font-black leading-none tracking-tighter text-brand-ink lg:text-[9rem]">{s.n}</span>
            <div className="lg:mt-5">
              <h3 className="t-title">{s.title}</h3>
              <p className="mt-2 text-muted lg:max-w-xs">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
