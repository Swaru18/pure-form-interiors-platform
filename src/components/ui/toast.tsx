"use client";

import { Toast } from "radix-ui";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { X } from "lucide-react";

type Item = { id: string; text: string; ok: boolean };
const Ctx = createContext<(text: string, ok?: boolean) => void>(() => {});
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, set] = useState<Item[]>([]);
  const push = useCallback((text: string, ok = true) => set((s) => [...s, { id: crypto.randomUUID(), text, ok }]), []);
  return (
    <Ctx.Provider value={push}>
      <Toast.Provider duration={5000}>
        {children}
        {items.map((t) => (
          <Toast.Root key={t.id} onOpenChange={(o) => { if (!o) setTimeout(() => set((s) => s.filter((i) => i.id !== t.id)), 200); }}
            className={`dlg-overlay flex items-center justify-between gap-4 px-5 py-4 text-cream shadow-2xl ${t.ok ? "bg-oxblood" : "border border-clay bg-charcoal"}`}>
            <Toast.Description>{t.text}</Toast.Description>
            <Toast.Close aria-label="Dismiss" className="grid size-8 shrink-0 place-items-center"><X className="size-4" /></Toast.Close>
          </Toast.Root>
        ))}
        <Toast.Viewport className="fixed bottom-4 right-4 z-[90] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2" />
      </Toast.Provider>
    </Ctx.Provider>
  );
}
