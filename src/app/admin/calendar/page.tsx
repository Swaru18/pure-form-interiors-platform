import Link from "next/link";
import { PageHead } from "@/components/admin/kit";
import { requireRole, STAFF } from "@/lib/auth";
import { isoDay, istLocal } from "@/lib/format";

const shift = (m: string, n: number) => { const [y, mo] = m.split("-").map(Number); return new Date(Date.UTC(y, mo - 1 + n, 1)).toISOString().slice(0, 7); };

export default async function Calendar({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const { month: asked } = await searchParams;
  const { db } = await requireRole(...STAFF);
  const month = asked && /^20\d\d-(0[1-9]|1[0-2])$/.test(asked) ? asked : isoDay().slice(0, 7);
  const { data } = await db.from("consultation_requests").select("*").in("status", ["confirmed", "completed"]).gte("scheduled_at", `${month}-01T00:00:00+05:30`).lt("scheduled_at", `${shift(month, 1)}-01T00:00:00+05:30`).order("scheduled_at");
  const [y, m] = month.split("-").map(Number);
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const title = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, 1)));
  return (
    <>
      <PageHead title={title}><nav aria-label="Month" className="flex gap-6"><Link className="link" href={`?month=${shift(month, -1)}`}>Previous</Link><Link className="link" href={`?month=${shift(month, 1)}`}>Next</Link></nav></PageHead>
      <div aria-hidden className="hidden grid-cols-7 text-sm text-muted md:grid">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <span key={d} className="px-2 pb-2">{d}</span>)}</div>
      <ol className="md:grid md:grid-cols-7 md:border-l md:border-t md:border-line">
        {lead > 0 && <li aria-hidden className="hidden border-b border-r border-line md:block" style={{ gridColumn: `span ${lead}` }} />}
        {Array.from({ length: days }, (_, i) => {
          const date = `${month}-${String(i + 1).padStart(2, "0")}`;
          const list = (data ?? []).filter((c) => istLocal(c.scheduled_at).startsWith(date));
          return (
            <li key={date} className={`min-h-28 border-line p-2 md:border-b md:border-r ${list.length ? "border-t md:border-t-0" : "hidden md:block"} ${date === isoDay() ? "bg-raised" : ""}`}>
              <time dateTime={date} className="tnum font-semibold">{i + 1}</time>
              {list.map((c) => <Link key={c.id} href={`/admin/consultations/${c.id}`} className="mt-1 block truncate bg-oxblood px-2 py-1.5 text-sm text-cream hover:bg-deep">{istLocal(c.scheduled_at).slice(11)} {c.name}</Link>)}
            </li>
          );
        })}
      </ol>
      {!data?.length && <p className="mt-6 text-muted">No confirmed consultations this month.</p>}
    </>
  );
}
