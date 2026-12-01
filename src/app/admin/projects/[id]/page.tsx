import { notFound } from "next/navigation";
import { ActionButton, ActionForm, ConfirmButton } from "@/components/admin/action-form";
import { Check, Facts, PageHead, Status } from "@/components/admin/kit";
import { ProjectForm } from "@/components/admin/project-form";
import { Input, Select, Textarea } from "@/components/forms/field";
import { Button, ButtonLink } from "@/components/ui/button";
import { addDocument, addUpdate, deleteMilestone, saveMilestone, toggleProjectItem } from "@/lib/actions/admin";
import { milestoneStatuses } from "@/lib/admin/resources";
import { requireRole, STAFF } from "@/lib/auth";
import { day, words } from "@/lib/format";

type M = { title: string; description: string; status: string; due_date: string | null; sort_order: number; is_published: boolean };
const MilestoneFields = ({ m }: { m?: M }) => <>
  <Input label="Title" name="title" defaultValue={m?.title} />
  <Select label="Status" name="status" placeholder={null} options={milestoneStatuses.map((s) => [s, words(s)] as const)} defaultValue={m?.status ?? "upcoming"} />
  <Input label="Due" name="due_date" type="date" optional defaultValue={m?.due_date ?? ""} />
  <Input label="Order" name="sort_order" type="number" defaultValue={m?.sort_order ?? 0} />
  <div className="sm:col-span-2"><Textarea label="Description" name="description" optional rows={2} defaultValue={m?.description} /></div>
  <Check name="is_published" label="Visible to the customer" defaultChecked={m?.is_published} />
  <div className="sm:col-span-2"><Button type="submit" tone="quiet">Save milestone</Button></div>
</>;

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { db, profile } = await requireRole(...STAFF);
  const { data: p } = await db.from("projects").select("*").eq("id", id).maybeSingle();
  if (!p) notFound();
  const [ms, ups, docs] = await Promise.all([
    db.from("project_milestones").select("*").eq("project_id", id).order("sort_order"),
    db.from("project_updates").select("*").eq("project_id", id).order("created_at", { ascending: false }),
    db.from("project_documents").select("*").eq("project_id", id).order("created_at", { ascending: false }),
  ]);
  const grid = "grid gap-x-8 gap-y-6 sm:grid-cols-2";
  return (
    <>
      <PageHead title={p.title}><div className="flex flex-wrap items-center gap-4"><Status s={p.status} /><ButtonLink href={`/admin/quotations/new?project=${id}`} tone="outline">New quotation</ButtonLink></div></PageHead>
      {profile.role === "designer" ? <Facts items={[["City", p.city], ["Start", day(p.start_date)], ["Target", day(p.target_date)], ["Summary", p.summary]]} /> : <ProjectForm p={p} />}
      <section className="mt-16"><h2 className="t-title mb-5">Milestones</h2>
        {ms.data?.map((m) => (
          <details key={m.id} className="border-t border-line">
            <summary className="flex flex-wrap items-center justify-between gap-3 py-4 font-semibold"><span>{m.title}</span><span className="flex items-center gap-4"><span className="text-sm font-normal text-muted">{m.is_published ? "Visible" : "Hidden"}</span><Status s={m.status} /></span></summary>
            <ActionForm action={saveMilestone.bind(null, id, m.id)} className={`${grid} bg-raised p-6`}><MilestoneFields m={m} /></ActionForm>
            <div className="bg-raised px-5 pb-5"><ConfirmButton action={deleteMilestone.bind(null, m.id)} label="Delete milestone" title="Delete this milestone?" text="It will also disappear from the customer’s account. This cannot be undone." /></div>
          </details>
        ))}
        <details className="border-y border-line"><summary className="py-4 font-semibold text-brand-ink">Add a milestone</summary><ActionForm reset action={saveMilestone.bind(null, id, null)} className={`${grid} bg-raised p-6`}><MilestoneFields /></ActionForm></details>
      </section>
      <div className="mt-16 grid gap-14 xl:grid-cols-2">
        <section><h2 className="t-title mb-5">Updates</h2>
          <ActionForm reset action={addUpdate.bind(null, id)} className="space-y-5 bg-raised p-6"><Input label="Title" name="title" /><Textarea label="Update" name="body" /><Check name="is_published" label="Publish to the customer" /><Button type="submit" tone="quiet">Save update</Button></ActionForm>
          {ups.data?.map((u) => <article key={u.id} className="border-b border-line py-5"><h3 className="text-lg font-semibold tracking-normal">{u.title}</h3><p className="mt-1 whitespace-pre-line">{u.body}</p><p className="mt-2 flex flex-wrap items-center gap-4 text-sm text-muted">{day(u.created_at)}<ActionButton action={toggleProjectItem.bind(null, "project_updates", u.id, !u.is_published)}>{u.is_published ? "Hide from customer" : "Publish to customer"}</ActionButton></p></article>)}
        </section>
        <section><h2 className="t-title mb-5">Documents</h2>
          <ActionForm reset action={addDocument.bind(null, id)} className="space-y-5 bg-raised p-6"><Input label="Name" name="name" /><Input label="File" name="file" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" hint="PDF, JPEG, PNG or WebP, up to 8 MB" /><Check name="is_shared" label="Share with the customer" /><Button type="submit" tone="quiet">Upload</Button></ActionForm>
          {docs.data?.map((d) => <div key={d.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-4"><a className="link font-semibold" href={`/files/${d.path}`}>{d.name}</a><ActionButton action={toggleProjectItem.bind(null, "project_documents", d.id, !d.is_shared)}>{d.is_shared ? "Stop sharing" : "Share with customer"}</ActionButton></div>)}
        </section>
      </div>
    </>
  );
}
