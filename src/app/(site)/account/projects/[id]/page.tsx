import { notFound } from "next/navigation";
import { Empty, PageHead, Status } from "@/components/admin/kit";
import { requireUser } from "@/lib/auth";
import { day } from "@/lib/format";

const stages = ["planning", "design", "approval", "execution", "handover", "completed"];

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { db, profile } = await requireUser();
  const { data: p } = await db.from("projects").select("*").eq("id", id).eq("customer_id", profile.id).maybeSingle();
  if (!p) notFound();
  const [ms, ups, docs] = await Promise.all([
    db.from("project_milestones").select("*").eq("project_id", id).eq("is_published", true).order("sort_order"),
    db.from("project_updates").select("*").eq("project_id", id).eq("is_published", true).order("created_at", { ascending: false }),
    db.from("project_documents").select("*").eq("project_id", id).eq("is_shared", true).order("created_at", { ascending: false }),
  ]);
  const at = stages.indexOf(p.status);
  return (
    <>
      <PageHead title={p.title}><Status s={p.status} /></PageHead>
      {p.summary && <p className="t-sub max-w-2xl text-muted">{p.summary}</p>}
      <ol aria-label="Stage" className="mt-8 grid grid-cols-3 gap-x-2 gap-y-4 sm:grid-cols-6">{stages.map((s, i) => <li key={s} aria-current={i === at ? "step" : undefined} className={`border-t-4 pt-2 text-sm font-semibold capitalize ${i <= at ? "border-clay" : "border-line text-muted"}`}>{s}</li>)}</ol>
      <section className="mt-14"><h2 className="t-title mb-5">Milestones</h2>
        {ms.data?.length ? <ol>{ms.data.map((m) => <li key={m.id} className="grid gap-2 border-t border-line py-5 last:border-b sm:grid-cols-[1fr_auto]"><div><p className="text-lg font-semibold">{m.title}</p><p className="text-muted">{m.description}</p></div><div className="flex items-center gap-4"><span className="tnum text-sm text-muted">{m.due_date && day(m.due_date)}</span><Status s={m.status} /></div></li>)}</ol> : <Empty>Milestones appear once your schedule is published.</Empty>}
      </section>
      <div className="mt-14 grid gap-14 xl:grid-cols-2">
        <section><h2 className="t-title mb-5">Updates</h2>{ups.data?.length ? ups.data.map((u) => <article key={u.id} className="border-t border-line py-5"><h3 className="text-lg font-semibold tracking-normal">{u.title}</h3><p className="text-sm text-muted">{day(u.created_at)}</p><p className="mt-2 whitespace-pre-line">{u.body}</p></article>) : <Empty>No updates yet.</Empty>}</section>
        <section><h2 className="t-title mb-5">Documents</h2>{docs.data?.length ? <ul>{docs.data.map((d) => <li key={d.id} className="border-t border-line"><a href={`/files/${d.path}`} className="flex justify-between gap-4 py-4 font-semibold hover:text-brand-ink">{d.name}<span className="link shrink-0">Download</span></a></li>)}</ul> : <Empty>Nothing has been shared yet.</Empty>}</section>
      </div>
    </>
  );
}
