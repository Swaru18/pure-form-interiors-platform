import { ArrowUpRight, LoaderCircle } from "lucide-react";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Tone = "brand" | "clay" | "light" | "outline" | "quiet";
const tones: Record<Tone, string> = {
  brand: "bg-oxblood text-cream hover:bg-deep",
  clay: "bg-cream text-deep hover:bg-brass",
  light: "bg-cream text-deep hover:bg-brass",
  outline: "border-[1.5px] border-current hover:bg-ink hover:text-bg",
  quiet: "bg-bg2 text-ink hover:bg-ink hover:text-bg",
};
const base = "group/btn inline-flex min-h-12 items-center justify-center gap-3 px-6 py-3 text-[0.95rem] font-semibold leading-tight transition-[background-color,color,transform] duration-300 active:scale-[0.97] disabled:opacity-60";

const Arrow = () => (
  <span className="relative size-[18px] shrink-0 overflow-hidden" aria-hidden>
    <ArrowUpRight className="absolute inset-0 size-[18px] transition-transform duration-300 group-hover/btn:translate-x-full group-hover/btn:-translate-y-full" />
    <ArrowUpRight className="absolute inset-0 size-[18px] -translate-x-full translate-y-full transition-transform duration-300 group-hover/btn:translate-0" />
  </span>
);

export function ButtonLink({ href, children, tone = "brand", arrow = true, className = "" }: { href: string; children: ReactNode; tone?: Tone; arrow?: boolean; className?: string }) {
  return <Link href={href} className={`${base} ${tones[tone]} ${className}`}>{children}{arrow && <Arrow />}</Link>;
}

export function Button({ tone = "brand", pending, children, className = "", ...rest }: ComponentProps<"button"> & { tone?: Tone; pending?: boolean }) {
  return (
    <button {...rest} disabled={pending || rest.disabled} className={`${base} ${tones[tone]} ${className}`}>
      {children}{pending && <LoaderCircle aria-label="Working" className="size-4 animate-spin" />}
    </button>
  );
}
