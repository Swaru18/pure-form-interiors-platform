"use client";

import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Magnetic } from "@/components/motion/effects";
import { ButtonLink } from "@/components/ui/button";

const slides = [
  { img: "/images/hero-living.jpg", pos: "50% 62%", label: "Homes and workplaces", lines: ["We shape spaces.", "You make them yours."], text: "Interiors designed with purpose, character and a clear understanding of the way you live and work.", href: "/projects", cta: "Explore projects" },
  { img: "/images/hero-dining.jpg", pos: "40% 60%", label: "Residential interiors", lines: ["Rooms drawn", "around real life."], text: "Apartments, villas and bungalows planned from the routines of the people inside them.", href: "/services/residential-interiors", cta: "See residential" },
  { img: "/images/hero-restaurant.jpg", pos: "50% 60%", label: "Commercial spaces", lines: ["Places people", "come back to."], text: "Offices, shops and restaurants that work behind the counter as well as in front of it.", href: "/services/commercial-interiors", cta: "See commercial" },
];
const ease = [0.22, 0.8, 0.18, 1] as const;
const DURATION = 7500;

export function Hero() {
  const reduce = useReducedMotion();
  const [[i, dir], set] = useState<[number, number]>([0, 1]);
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const go = useCallback((d: number) => { setStarted(true); set(([n]) => [(n + d + slides.length) % slides.length, d]); }, []);
  const stopped = paused || Boolean(reduce);

  useEffect(() => {
    if (stopped) return;
    const t = setTimeout(() => { if (!document.hidden) go(1); }, DURATION);
    return () => clearTimeout(t);
  }, [i, stopped, go]);

  const s = slides[i];
  return (
    <section ref={ref} aria-roledescription="carousel" aria-label="Introduction" className="relative isolate flex min-h-[max(34rem,calc(100svh-7.5rem))] flex-col justify-end overflow-hidden bg-charcoal text-cream lg:min-h-[max(36rem,calc(100svh-9.5rem))]">
      <motion.div className="absolute inset-0 -z-10" style={{ y }}>
        <AnimatePresence initial={false} custom={dir}>
          <motion.div key={i} custom={dir} className="absolute inset-0"
            variants={{ in: (d: number) => ({ clipPath: d > 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)", zIndex: 1 }), on: { clipPath: "inset(0 0 0 0)", zIndex: 1 }, out: { zIndex: 0, opacity: 0.999 } }}
            initial={reduce ? false : "in"} animate="on" exit="out" transition={{ duration: 1.1, ease }}>
            <motion.div className="absolute inset-0" initial={reduce ? false : { scale: 1.1 }} animate={{ scale: 1 }} transition={{ duration: 2.4, ease }}>
              <Image src={s.img} alt="" fill priority={i === 0} sizes="100vw" className="object-cover" style={{ objectPosition: s.pos }} />
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </motion.div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-[#1b1010]/95 from-5% via-[#1b1010]/65 via-60% to-transparent sm:via-[#1b1010]/38 sm:via-50%" />

      <div className="wrap pb-8 pt-24 lg:pb-12" aria-live={stopped ? "polite" : "off"}>
        <motion.p key={`l${i}`} initial={started ? { x: -24, opacity: 0 } : false} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.6, ease }} className="inline-block bg-oxblood px-3.5 py-2 text-[0.82rem] font-semibold">{s.label}</motion.p>
        <h1 className="t-hero mt-5">
          {s.lines.map((line, n) => (
            <span key={`${i}-${n}`} className="block overflow-hidden pb-[0.12em] -mb-[0.1em]">
              <motion.span className="block" initial={started && !reduce ? { y: "105%" } : false} animate={{ y: 0 }} transition={{ duration: 0.95, delay: 0.1 + n * 0.1, ease }}>{line}</motion.span>
            </span>
          ))}
        </h1>
        <div className="mt-6 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <motion.div key={`t${i}`} initial={started ? { opacity: 0, y: 18 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.3, ease }}>
            <p className="t-sub max-w-xl text-cream/90">{s.text}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Magnetic><ButtonLink href={s.href} tone="light">{s.cta}</ButtonLink></Magnetic>
              <ButtonLink href="/consultation" tone="outline" arrow={false} className="hover:bg-cream! hover:text-deep!">Start your project</ButtonLink>
            </div>
          </motion.div>
          <div className="flex items-center gap-5">
            <div className="flex items-center gap-2" aria-hidden>
              {slides.map((_, n) => (
                <span key={n} className="relative h-[3px] w-10 overflow-hidden bg-cream/35 sm:w-14">
                  {n === i && <motion.span key={`${i}-${stopped}`} className="absolute inset-0 origin-left bg-cream" initial={{ scaleX: stopped ? 1 : 0 }} animate={{ scaleX: 1 }} transition={{ duration: stopped ? 0 : DURATION / 1000, ease: "linear" }} />}
                </span>
              ))}
            </div>
            <div className="flex bg-oxblood">
              <HeroBtn label="Previous slide" onClick={() => go(-1)}><ArrowLeft className="size-5" /></HeroBtn>
              <HeroBtn label={paused ? "Play slides" : "Pause slides"} onClick={() => setPaused((p) => !p)}>{paused ? <Play className="size-5" /> : <Pause className="size-5" />}</HeroBtn>
              <HeroBtn label="Next slide" onClick={() => go(1)}><ArrowRight className="size-5" /></HeroBtn>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function HeroBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" aria-label={label} onClick={onClick} className="grid size-12 place-items-center transition-colors hover:bg-deep active:bg-clay sm:size-14">{children}</button>;
}
