"use client";

import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useState, type ReactNode } from "react";

/** Pointer label over [data-cursor] elements. Mouse only, and off when reduced motion is preferred. */
export function CursorZone({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const [label, setLabel] = useState<string | null>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 500, damping: 40 });
  const y = useSpring(my, { stiffness: 500, damping: 40 });
  return (
    <div onPointerLeave={() => setLabel(null)} onPointerMove={(e) => {
      if (reduce || e.pointerType !== "mouse") return;
      mx.set(e.clientX); my.set(e.clientY);
      setLabel((e.target as Element).closest<HTMLElement>("[data-cursor]")?.dataset.cursor ?? null);
    }}>
      {children}
      <AnimatePresence>
        {label && (
          <motion.div aria-hidden style={{ x, y }} className="pointer-events-none fixed left-0 top-0 z-40">
            <motion.span initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }} transition={{ duration: 0.2 }}
              className="grid size-24 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-cream text-center text-[0.82rem] font-bold leading-tight text-deep">{label}</motion.span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
