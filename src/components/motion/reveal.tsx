"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      el.classList.add("in");
      io.disconnect();
    }, { rootMargin: "0px 0px -8% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

export function Reveal({ children, kind = "up", delay = 0, className }: { children: ReactNode; kind?: "up" | "mask" | "side"; delay?: number; className?: string }) {
  const ref = useInView<HTMLDivElement>();
  return <div ref={ref} data-reveal={kind} className={className} style={{ "--d": `${delay}ms` } as CSSProperties}>{children}</div>;
}

export function RevealWords({ text, as: Tag = "h2", className }: { text: string; as?: "h1" | "h2" | "p"; className?: string }) {
  const ref = useInView<HTMLHeadingElement>();
  return (
    <Tag ref={ref} data-reveal="words" className={className}>
      {text.split(" ").map((w, i) => (
        <span key={i}>{i > 0 && " "}<span className="w"><span style={{ "--i": i } as CSSProperties}>{w}</span></span></span>
      ))}
    </Tag>
  );
}
