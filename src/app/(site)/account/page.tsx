import Link from "next/link";
import { PageHead, Rows, Status } from "@/components/admin/kit";
import { ButtonLink } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { day, inr, when, words } from "@/lib/format";

export default async function Overview() {
  const { db, profile } = await requireUser();
  const me = profile.id;
  const [projects, quotes, cons, notes] = await Promise.all([
    db.from("projects").select("*").eq("customer_id", me).order("updated_at", { ascending: false }).limit(1),
    db.from("quotations").select("*").eq("customer_id", me).eq("status", "shared").limit(3),
    db.from("consultation_requests").select("*").eq("user_id", me).in("status", ["pending", "confirmed"]).order("preferred_date").limit(1),
    db.from("notifications").select("*").eq("user_id", me).order("created_at", { ascending: false }).limit(4),
  ]);
  const p = projects.data?.[0], c = cons.data?.[0];
  return (
    <>
      <PageHead title="Overview" />
      {!profile.phone && <p className="mb-8 border-[1.5px] border-accent p-4">Your profile has no phone number yet. <Link className="link" href="/account/profile">Complete your profile</Link> so we can reach you.</p>}
      {p ? (
        <Link href={`/account/projects/${p.id}`} className="group block bg-deep p-7 text-cream transition-[translate] duration-500 ease-form hover:-translate-y-1.5 sm:p-10">
          <span className="text-cream/80">{p.city}</span>
          <span className="mt-1 block font-display text-[clamp(1.9rem,4vw,3.5rem)] font-black leading-none tracking-tight">{p.title}</span>
          <span className="mt-6 flex flex-wrap gap-x-8 gap-y-1"><span>Stage: <b>{words(p.status)}</b></span><span>Target: <b>{day(p.target_date)}</b></span></span>
        </Link>
      ) : (
        <div className="bg-raised p-7 sm:p-10"><h2 className="t-title">No project yet.</h2><p className="mt-2 max-w-md text-muted">When our team opens a project for you, its milestones, updates and documents appear here.</p><ButtonLink href="/consultation" className="mt-6">Book a consultation</ButtonLink></div>
      )}
      {quotes.data?.map((q) => <Link key={q.id} href={`/account/quotations/${q.id}`} className="mt-4 flex flex-wrap items-center justify-between gap-4 bg-bg2 p-6"><span className="text-lg font-semibold">{q.title}</span><span className="tnum">{inr(q.total)}</span><span className="link font-semibold">Review quotation</span></Link>)}
      {c && <section className="mt-12"><h2 className="t-title mb-4">Next consultation</h2><div className="flex flex-wrap items-center justify-between gap-3 border-y border-line py-4"><span>{c.status === "confirmed" ? when(c.scheduled_at) : `Requested for ${day(c.preferred_date)}, ${c.preferred_slot}`}</span><Status s={c.status} /></div></section>}
      <section className="mt-12"><h2 className="t-title mb-4">Recent</h2><Rows empty="Nothing yet." items={(notes.data ?? []).map((n) => ({ key: n.id, title: n.title, sub: n.body, meta: day(n.created_at), href: n.href ?? undefined }))} /></section>
    </>
  );
}
