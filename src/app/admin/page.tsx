import Link from "next/link";
import { PageHead, Rows } from "@/components/admin/kit";
import { requireRole, STAFF } from "@/lib/auth";
import { day, isoDay, when } from "@/lib/format";

export default async function Overview() {
  const { db, profile } = await requireRole(...STAFF);
  const [enq, pending, upcoming, projects, quotes] = await Promise.all([
    db.from("enquiries").select("*").eq("status", "new").order("created_at", { ascending: false }).limit(100),
    db.from("consultation_requests").select("*").eq("status", "pending").order("preferred_date").limit(100),
    db.from("consultation_requests").select("*").eq("status", "confirmed").gte("scheduled_at", `${isoDay()}T00:00:00+05:30`).order("scheduled_at").limit(6),
    db.from("projects").select("id").not("status", "in", "(completed,on_hold)").limit(100),
    db.from("quotations").select("id").eq("status", "shared").limit(100),
  ]);
  const n = (a: unknown[] | null) => (a && a.length >= 100 ? "99+" : String(a?.length ?? 0));
  const tiles: [string, string, string][] = [["New enquiries", n(enq.data), "/admin/enquiries?status=new"], ["Awaiting a time", n(pending.data), "/admin/consultations?status=pending"], ["Active projects", n(projects.data), "/admin/projects"], ["Quotations out", n(quotes.data), "/admin/quotations"]];
  return (
    <>
      <PageHead title={`Hello, ${profile.full_name?.split(" ")[0] ?? "there"}.`} />
      <ul className="grid grid-cols-2 border-l border-t border-line xl:grid-cols-4">
        {tiles.map(([l, v, h]) => <li key={l} className="border-b border-r border-line"><Link href={h} className="block p-5 transition-colors hover:bg-raised sm:p-7"><span className="tnum block font-display text-[clamp(2.6rem,5vw,4.5rem)] font-black leading-none text-brand-ink">{v}</span><span className="mt-2 block font-semibold">{l}</span></Link></li>)}
      </ul>
      <div className="mt-12 grid gap-12 xl:grid-cols-2">
        <section><h2 className="t-title mb-4">Newest enquiries</h2><Rows empty="No new enquiries." items={(enq.data ?? []).slice(0, 6).map((e) => ({ key: e.id, href: `/admin/enquiries/${e.id}`, title: e.name, sub: `${e.service}, ${e.city}`, meta: day(e.created_at) }))} /></section>
        <section><h2 className="t-title mb-4">Coming up</h2><Rows empty="No confirmed consultations ahead." items={(upcoming.data ?? []).map((c) => ({ key: c.id, href: `/admin/consultations/${c.id}`, title: c.name, sub: `${c.project_type}, ${c.city}`, meta: when(c.scheduled_at) }))} /></section>
      </div>
    </>
  );
}
