import Link from "next/link";
import { words } from "@/lib/format";

export function StatusFilter({ path, options, current }: { path: string; options: readonly string[]; current?: string }) {
  return <nav aria-label="Filter by status" className="mb-6 flex flex-wrap gap-1">{["", ...options].map((s) => <Link key={s} href={s ? `${path}?status=${s}` : path} aria-current={(current ?? "") === s ? "true" : undefined} className={`min-h-11 px-4 py-2.5 font-semibold ${(current ?? "") === s ? "bg-oxblood text-cream" : "hover:bg-bg2"}`}>{s ? words(s) : "All"}</Link>)}</nav>;
}
