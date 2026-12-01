import Link from "next/link";
import type { ReactNode } from "react";
import { words } from "@/lib/format";

const strong = ["new", "pending", "shared"];
const done = ["won", "confirmed", "accepted", "done", "completed"];
export function Status({ s }: { s: string }) {
  return <span className={`inline-block whitespace-nowrap px-2.5 py-1 text-[0.82rem] font-semibold ${strong.includes(s) ? "bg-oxblood text-cream" : done.includes(s) ? "border-[1.5px] border-ok text-ok" : "bg-bg2 text-ink"}`}>{words(s)}</span>;
}
export function PageHead({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="mb-9 flex flex-wrap items-end justify-between gap-4"><h1 className="text-[clamp(2rem,3.6vw,3.4rem)] font-black leading-none">{title}</h1>{children}</div>;
}
export function Empty({ children }: { children: ReactNode }) {
  return <div className="border-y border-line py-12 text-muted">{children}</div>;
}
export type RowItem = { key: string; href?: string; title: string; sub?: ReactNode; meta?: ReactNode; status?: string };
export function Rows({ items, empty }: { items: RowItem[]; empty: ReactNode }) {
  if (!items.length) return <Empty>{empty}</Empty>;
  return (
    <ul>
      {items.map((r) => {
        const body = <>
          <span className="min-w-0"><span className="block truncate text-lg font-semibold">{r.title}</span>{r.sub && <span className="block text-muted">{r.sub}</span>}</span>
          <span className="flex flex-wrap items-center gap-x-5 gap-y-2">{r.meta && <span className="tnum text-sm text-muted">{r.meta}</span>}{r.status && <Status s={r.status} />}</span>
        </>;
        const cls = "flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center sm:gap-6";
        return <li key={r.key} className="border-t border-line last:border-b">{r.href ? <Link href={r.href} className={`${cls} transition-[background-color,padding] duration-300 hover:bg-raised hover:px-4`}>{body}</Link> : <div className={cls}>{body}</div>}</li>;
      })}
    </ul>
  );
}
export function Facts({ items }: { items: [string, ReactNode][] }) {
  return <dl>{items.filter(([, v]) => v).map(([k, v]) => <div key={k} className="grid grid-cols-[8rem_1fr] gap-4 border-t border-line py-2.5 last:border-b"><dt className="text-muted">{k}</dt><dd className="min-w-0 whitespace-pre-line break-words font-medium">{v}</dd></div>)}</dl>;
}
export function Check({ name, label, defaultChecked, hint }: { name: string; label: string; defaultChecked?: boolean; hint?: string }) {
  return <label className="flex min-h-11 items-center gap-3 font-semibold"><input type="checkbox" name={name} defaultChecked={defaultChecked} className="size-5 shrink-0 accent-oxblood" /><span>{label}{hint && <span className="block text-sm font-normal text-muted">{hint}</span>}</span></label>;
}
export function Pager({ path, page, more, query = "" }: { path: string; page: number; more: boolean; query?: string }) {
  if (page === 1 && !more) return null;
  return <nav aria-label="Pages" className="mt-6 flex gap-6">{page > 1 && <Link className="link" href={`${path}?page=${page - 1}${query}`}>Newer</Link>}{more && <Link className="link" href={`${path}?page=${page + 1}${query}`}>Older</Link>}</nav>;
}
export const PAGE = 30;
export const pageOf = (v: string | string[] | undefined) => Math.max(1, Math.floor(Number(v)) || 1);
