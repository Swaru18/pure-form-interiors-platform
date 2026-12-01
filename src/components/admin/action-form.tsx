"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type ReactNode } from "react";
import { AlertDialog } from "radix-ui";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import type { AdminResult } from "@/lib/actions/admin";

/** Submits without React's automatic reset, so a rejected form keeps what was typed. */
export function ActionForm({ action, children, className, reset }: { action: (f: FormData) => Promise<AdminResult>; children: ReactNode; className?: string; reset?: boolean }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const ref = useRef<HTMLFormElement>(null);
  const toast = useToast();
  const router = useRouter();
  return (
    <form ref={ref} className={className} aria-busy={pending} onSubmit={(e) => {
      e.preventDefault();
      if (pending) return;
      const data = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
      start(async () => {
        setError("");
        let r: AdminResult;
        try { r = await action(data); } catch { r = { ok: false, message: "We could not reach the server. Files must be 8 MB or smaller." }; }
        if (!r.ok) return setError(r.message);
        toast(r.message);
        if (reset) ref.current?.reset();
        if (r.href) router.push(r.href);
      });
    }}>
      <fieldset disabled={pending} className="contents">{children}</fieldset>
      {error && <p role="alert" className="mt-3 border-[1.5px] border-error px-4 py-2.5 text-error sm:col-span-full">{error}</p>}
    </form>
  );
}

export function ConfirmButton({ action, label, title, text }: { action: () => Promise<AdminResult>; label: string; title: string; text: string }) {
  const [pending, start] = useTransition();
  const toast = useToast();
  const router = useRouter();
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger className="min-h-11 px-2 font-semibold text-error underline underline-offset-4">{label}</AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="dlg-overlay fixed inset-0 z-50 bg-black/60" />
        <AlertDialog.Content className="dlg-overlay fixed left-1/2 top-1/2 z-50 w-[min(28rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 bg-raised p-7 text-ink shadow-2xl">
          <AlertDialog.Title className="t-title">{title}</AlertDialog.Title>
          <AlertDialog.Description className="mt-3 text-muted">{text}</AlertDialog.Description>
          <div className="mt-7 flex flex-wrap gap-3">
            <AlertDialog.Action asChild><Button pending={pending} onClick={() => start(async () => { const r = await action(); toast(r.message, r.ok); if (r.ok && r.href) router.push(r.href); })}>{label}</Button></AlertDialog.Action>
            <AlertDialog.Cancel asChild><Button tone="quiet">Cancel</Button></AlertDialog.Cancel>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}

export function ActionButton({ action, children }: { action: () => Promise<AdminResult>; children: ReactNode }) {
  const [pending, start] = useTransition();
  const toast = useToast();
  return <button type="button" disabled={pending} onClick={() => start(async () => { const r = await action(); toast(r.message, r.ok); })} className="link min-h-11 px-1 font-semibold">{children}</button>;
}
