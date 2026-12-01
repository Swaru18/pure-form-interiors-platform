"use client";

import { useId, type ComponentProps, type ReactElement } from "react";

type Base = { label: string; error?: string; hint?: string };
function Shell({ label, error, hint, id, optional, children }: Base & { id: string; optional?: boolean; children: ReactElement }) {
  return (
    <div>
      <label htmlFor={id} className="text-[0.92rem] font-semibold">{label}{optional && <span className="font-normal text-muted"> (optional)</span>}</label>
      {children}
      {hint && !error && <p id={`${id}-h`} className="mt-1 text-sm text-muted">{hint}</p>}
      {error && <p id={`${id}-e`} role="alert" className="mt-1 text-sm font-medium text-error">{error}</p>}
    </div>
  );
}
const aria = (id: string, error?: string, hint?: string) => ({ id, "aria-invalid": error ? true : undefined, "aria-describedby": error ? `${id}-e` : hint ? `${id}-h` : undefined, className: "field" });

export function Input({ label, error, hint, optional, ...rest }: Base & { optional?: boolean } & ComponentProps<"input">) {
  const id = useId();
  return <Shell {...{ label, error, hint, id, optional }}><input {...rest} {...aria(id, error, hint)} /></Shell>;
}
export function Textarea({ label, error, hint, optional, ...rest }: Base & { optional?: boolean } & ComponentProps<"textarea">) {
  const id = useId();
  return <Shell {...{ label, error, hint, id, optional }}><textarea rows={4} {...rest} {...aria(id, error, hint)} /></Shell>;
}
export type Option = string | readonly [string, string];
export function Select({ label, error, hint, optional, options, placeholder = "Select", ...rest }: Base & { optional?: boolean; options: readonly Option[]; placeholder?: string | null } & ComponentProps<"select">) {
  const id = useId();
  return (
    <Shell {...{ label, error, hint, id, optional }}>
      <select {...rest} {...aria(id, error, hint)}>
        {placeholder !== null && <option value="">{placeholder}</option>}
        {options.map((o) => { const [v, t] = typeof o === "string" ? [o, o] : o; return <option key={v} value={v}>{t}</option>; })}
      </select>
    </Shell>
  );
}
/** Off-screen honeypot. */
export function Trap(props: ComponentProps<"input">) {
  return <div aria-hidden className="absolute -left-[9999px]"><label>Website<input tabIndex={-1} autoComplete="off" {...props} /></label></div>;
}
