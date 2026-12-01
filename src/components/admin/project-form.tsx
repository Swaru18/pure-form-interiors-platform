import { Input, Select, Textarea } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { cities } from "@/content/catalog";
import { saveProject } from "@/lib/actions/admin";
import { people } from "@/lib/admin/people";
import { projectStatuses } from "@/lib/admin/resources";
import { requireRole } from "@/lib/auth";
import { words } from "@/lib/format";
import { ActionForm } from "./action-form";

type P = { id?: string; title?: string; customer_id?: string; designer_id?: string | null; manager_id?: string | null; status?: string; city?: string; summary?: string; start_date?: string | null; target_date?: string | null };

export async function ProjectForm({ p }: { p: P }) {
  const { db, profile } = await requireRole("admin", "project_manager");
  const [customers, designers, managers] = await Promise.all([people(db, "customer"), people(db, "designer", "admin"), people(db, "project_manager", "admin")]);
  return (
    <ActionForm action={saveProject.bind(null, p.id ?? null)} className="grid max-w-4xl gap-x-8 gap-y-7 sm:grid-cols-2">
      <div className="sm:col-span-2"><Input label="Title" name="title" defaultValue={p.title} /></div>
      <Select label="Customer" name="customer_id" options={customers} defaultValue={p.customer_id ?? ""} hint="Customers appear here after they create an account" />
      <Select label="City" name="city" options={cities.map((c) => c.name)} defaultValue={p.city ?? ""} />
      <Select label="Stage" name="status" placeholder={null} options={projectStatuses.map((s) => [s, words(s)] as const)} defaultValue={p.status ?? "planning"} />
      <Select label="Designer" name="designer_id" optional placeholder="Not assigned" options={designers} defaultValue={p.designer_id ?? ""} />
      {profile.role === "admin" && <Select label="Project manager" name="manager_id" optional placeholder="Not assigned" options={managers} defaultValue={p.manager_id ?? ""} />}
      <Input label="Start" name="start_date" type="date" optional defaultValue={p.start_date ?? ""} />
      <Input label="Target handover" name="target_date" type="date" optional defaultValue={p.target_date ?? ""} />
      <div className="sm:col-span-2"><Textarea label="Summary for the customer" name="summary" optional defaultValue={p.summary} /></div>
      <div className="sm:col-span-2"><Button type="submit">Save project</Button></div>
    </ActionForm>
  );
}
