"use client";

import { Plus, X } from "lucide-react";
import { useState } from "react";
import { inr } from "@/lib/format";

export type Item = { description: string; qty: number; rate: number };
type Line = { id: number; description: string; qty: string; rate: string };

export function QuoteItems({ initial }: { initial: Item[] }) {
  const [lines, set] = useState<Line[]>(() => (initial.length ? initial : [{ description: "", qty: 1, rate: 0 }]).map((l, id) => ({ id, description: l.description, qty: String(l.qty), rate: String(l.rate) })));
  const edit = (id: number, k: "description" | "qty" | "rate", v: string) => set((a) => a.map((l) => (l.id === id ? { ...l, [k]: v } : l)));
  const total = lines.reduce((s, l) => s + (Number(l.qty) || 0) * (Number(l.rate) || 0), 0);
  return (
    <fieldset className="sm:col-span-2">
      <legend className="font-semibold">Lines</legend>
      <input type="hidden" name="items" value={JSON.stringify(lines.map(({ description, qty, rate }) => ({ description, qty, rate })))} />
      {lines.map((l, i) => (
        <div key={l.id} className="grid grid-cols-[1fr_1fr_2.75rem] items-end gap-x-4 border-b border-line py-3 sm:grid-cols-[1fr_6rem_9rem_2.75rem]">
          <label className="col-span-3 sm:col-span-1"><span className="text-sm text-muted">Description</span><input className="field" aria-label={`Line ${i + 1} description`} value={l.description} onChange={(e) => edit(l.id, "description", e.target.value)} /></label>
          <label><span className="text-sm text-muted">Quantity</span><input className="field tnum" type="number" min="0" step="any" aria-label={`Line ${i + 1} quantity`} value={l.qty} onChange={(e) => edit(l.id, "qty", e.target.value)} /></label>
          <label><span className="text-sm text-muted">Rate, ₹</span><input className="field tnum" type="number" min="0" step="any" aria-label={`Line ${i + 1} rate`} value={l.rate} onChange={(e) => edit(l.id, "rate", e.target.value)} /></label>
          <button type="button" aria-label={`Remove line ${i + 1}`} disabled={lines.length === 1} onClick={() => set((a) => a.filter((x) => x.id !== l.id))} className="grid size-11 place-items-center hover:bg-bg2 disabled:opacity-30"><X className="size-5" /></button>
        </div>
      ))}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <button type="button" onClick={() => set((a) => [...a, { id: Math.max(...a.map((x) => x.id)) + 1, description: "", qty: "1", rate: "0" }])} className="inline-flex min-h-11 items-center gap-2 font-semibold"><Plus className="size-5" />Add line</button>
        <p className="tnum font-display text-2xl font-extrabold">{inr(total)}</p>
      </div>
    </fieldset>
  );
}
