"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cities, modes, propertyTypes, slots } from "@/content/catalog";
import { requestConsultation } from "@/lib/actions/public";
import { consultationSchema } from "@/lib/validation";
import { Input, Select, Textarea, Trap } from "./field";
import { FormMessage } from "./form-message";
import { Outcome } from "./outcome";
import { useActionForm } from "./use-action-form";

const steps = [
  { title: "The space", fields: ["project_type", "city", "property_type", "area_sqft"] },
  { title: "The meeting", fields: ["mode", "preferred_date", "preferred_slot"] },
  { title: "You", fields: ["name", "email", "phone", "message"] },
];

export function ConsultationForm({ services, min, max }: { services: string[]; min: string; max: string }) {
  const [step, setStep] = useState(0);
  const f = useActionForm(consultationSchema, requestConsultation, { mode: "video_call" });
  if (f.result?.ok) return <Outcome title="Request pending." message={f.result.message} />;
  const go = async (n: number) => { if (n < step || await f.trigger(steps[step].fields)) setStep(n); };
  // A server-side error may belong to an earlier step: show that step.
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    if (step < 2) { e.preventDefault(); return go(step + 1); }
    await f.submit(e);
    const bad = steps.findIndex((s) => s.fields.some((k) => f.getFieldState(k).invalid));
    if (bad >= 0) setStep(bad);
  };
  return (
    <form onSubmit={submit} noValidate className="relative">
      <ol className="grid grid-cols-3 gap-2">
        {steps.map((s, i) => (
          <li key={s.title} aria-current={i === step ? "step" : undefined}>
            <button type="button" disabled={i > step} onClick={() => go(i)} className={`w-full border-t-4 pt-3 text-left font-display text-base font-extrabold tracking-tight transition-colors sm:text-2xl ${i <= step ? "border-clay" : "border-line text-muted"}`}>{s.title}</button>
          </li>
        ))}
      </ol>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25 }} className="mt-10 grid gap-x-8 gap-y-7 sm:grid-cols-2">
          {step === 0 && <>
            <Select label="Project" options={services} {...f.bind("project_type")} />
            <Select label="City" options={cities.map((c) => c.name)} {...f.bind("city")} />
            <Select label="Property" optional options={propertyTypes} {...f.bind("property_type")} />
            <Input label="Area in sq ft" optional inputMode="numeric" {...f.bind("area_sqft")} />
          </>}
          {step === 1 && <>
            <div className="sm:col-span-2"><Pick legend="How should we meet?" options={modes} reg={f.register("mode")} error={f.err("mode")} /></div>
            <Input label="Preferred date" type="date" min={min} max={max} {...f.bind("preferred_date")} />
            <div className="sm:col-span-2"><Pick legend="Preferred time (IST)" options={slots} reg={f.register("preferred_slot")} error={f.err("preferred_slot")} /></div>
          </>}
          {step === 2 && <>
            <Input label="Name" autoComplete="name" {...f.bind("name")} />
            <Input label="Phone" type="tel" autoComplete="tel" {...f.bind("phone")} />
            <Input label="Email" type="email" autoComplete="email" {...f.bind("email")} />
            <div className="sm:col-span-2"><Textarea label="Anything we should know" optional {...f.bind("message")} /></div>
          </>}
        </motion.div>
      </AnimatePresence>
      <Trap {...f.register("website")} />
      <div className="mt-10 space-y-4">
        <FormMessage result={f.result} />
        <div className="flex flex-wrap gap-3">
          {step > 0 && <Button type="button" tone="quiet" onClick={() => go(step - 1)}>Back</Button>}
          <Button type="submit" pending={f.pending}>{step < 2 ? "Continue" : "Request consultation"}</Button>
        </div>
        <p className="text-sm text-muted">Your time is a request. It is confirmed only when our team replies.</p>
      </div>
    </form>
  );
}

function Pick({ legend, options, reg, error }: { legend: string; options: readonly (readonly [string, string])[]; reg: object; error?: string }) {
  return (
    <fieldset>
      <legend className="text-[0.92rem] font-semibold">{legend}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map(([v, t]) => (
          <label key={v} className="relative">
            <input type="radio" value={v} {...reg} className="peer absolute inset-0 size-full cursor-pointer opacity-0" />
            <span className="block min-h-12 border-[1.5px] border-field px-5 py-2.5 font-medium transition-colors peer-checked:border-oxblood peer-checked:bg-oxblood peer-checked:text-cream peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent peer-hover:border-ink">{t}</span>
          </label>
        ))}
      </div>
      {error && <p role="alert" className="mt-2 text-sm font-medium text-error">{error}</p>}
    </fieldset>
  );
}
