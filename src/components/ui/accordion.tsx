"use client";

import { Plus } from "lucide-react";
import { Accordion as A } from "radix-ui";

export function Accordion({ items }: { items: { question: string; answer: string }[] }) {
  return (
    <A.Root type="single" collapsible>
      {items.map((f) => (
        <A.Item key={f.question} value={f.question} className="border-t border-line last:border-b">
          <A.Header asChild><h3 className="tracking-tight">
            <A.Trigger className="group flex w-full items-center justify-between gap-6 py-6 text-left font-sans text-lg font-semibold leading-snug tracking-normal hover:text-brand-ink">
              {f.question}<Plus aria-hidden className="size-6 shrink-0 transition-[rotate] duration-300 group-data-[state=open]:rotate-45" />
            </A.Trigger></h3></A.Header>
          <A.Content className="acc-content"><p className="max-w-2xl pb-7 text-muted">{f.answer}</p></A.Content>
        </A.Item>
      ))}
    </A.Root>
  );
}
