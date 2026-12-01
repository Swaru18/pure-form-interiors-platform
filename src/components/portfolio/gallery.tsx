"use client";

import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { Dialog } from "radix-ui";
import { useRef, useState } from "react";
import { CursorZone } from "./cursor-zone";

export function Gallery({ images, title }: { images: { url: string; alt: string }[]; title: string }) {
  const [i, set] = useState<number | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const go = (d: number) => set((n) => (n === null ? n : (n + d + images.length) % images.length));
  return (
    <CursorZone>
      <div className="grid gap-4 lg:grid-cols-12 lg:gap-6">
        {images.map((im, n) => (
          <button key={im.url} type="button" data-cursor="Enlarge" aria-label={`Enlarge: ${im.alt}`} onClick={(e) => { opener.current = e.currentTarget; set(n); }}
            className={`group relative overflow-hidden bg-bg2 ${n % 3 === 0 ? "aspect-[16/10] lg:col-span-12" : n % 3 === 1 ? "aspect-[4/3] lg:col-span-7" : "aspect-[4/3] lg:col-span-5 lg:aspect-auto"}`}>
            <Image src={im.url} alt={im.alt} fill sizes={n % 3 === 0 ? "100vw" : "(min-width: 1024px) 58vw, 100vw"} className="object-cover transition-[scale] duration-1000 ease-form group-hover:scale-105 group-active:scale-[1.02]" />
          </button>
        ))}
      </div>
      <Dialog.Root open={i !== null} onOpenChange={(o) => !o && set(null)}>
        <Dialog.Portal>
          <Dialog.Content aria-describedby={undefined} onCloseAutoFocus={(e) => { e.preventDefault(); opener.current?.focus(); }} className="dlg-overlay fixed inset-0 z-[70] flex flex-col bg-[#1b1010] text-cream"
            onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}>
            <div className="flex items-center justify-between px-5 py-3">
              <Dialog.Title className="font-semibold">{title}{i !== null && <span className="tnum ml-3 font-normal text-cream/75">{i + 1} of {images.length}</span>}</Dialog.Title>
              <Dialog.Close aria-label="Close" className="grid size-12 place-items-center hover:bg-oxblood"><X className="size-6" /></Dialog.Close>
            </div>
            <div className="relative flex-1 overflow-hidden">
              <AnimatePresence initial={false}>
                {i !== null && (
                  <motion.div key={i} className="absolute inset-0 touch-pan-y" drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.35}
                    onDragEnd={(_, d) => { if (d.offset.x < -70) go(1); else if (d.offset.x > 70) go(-1); }}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                    <Image src={images[i].url} alt={images[i].alt} fill sizes="100vw" className="object-contain" draggable={false} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="flex items-center justify-between gap-4 px-5 py-3">
              <p className="text-cream/85" aria-live="polite">{i !== null && images[i].alt}</p>
              {images.length > 1 && <div className="flex shrink-0">
                <button type="button" aria-label="Previous image" onClick={() => go(-1)} className="grid size-12 place-items-center hover:bg-oxblood"><ArrowLeft className="size-5" /></button>
                <button type="button" aria-label="Next image" onClick={() => go(1)} className="grid size-12 place-items-center hover:bg-oxblood"><ArrowRight className="size-5" /></button>
              </div>}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </CursorZone>
  );
}
