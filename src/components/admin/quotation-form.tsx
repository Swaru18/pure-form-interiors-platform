import { Input, Select, Textarea } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { saveQuotation } from "@/lib/actions/admin";
import { people } from "@/lib/admin/people";
import { requireRole, STAFF } from "@/lib/auth";
import { ActionForm } from "./action-form";
import { QuoteItems, type Item } from "./quote-items";

type Q = { id?: string; title?: string; customer_id?: string; project_id?: string | null; notes?: string; valid_until?: string | null; items?: unknown; status?: string };

export async function QuotationForm({ q }: { q: Q }) {
  const { db } = await requireRole(...STAFF);
  const [customers, projects] = await Promise.all([people(db, "customer"), db.from("projects").select("id,title").order("title").limit(500)]);
  return (
    <ActionForm action={saveQuotation.bind(null, q.id ?? null)} className="grid max-w-4xl gap-x-8 gap-y-7 sm:grid-cols-2">
      <div className="sm:col-span-2"><Input label="Title" name="title" defaultValue={q.title} /></div>
      <Select label="Customer" name="customer_id" options={customers} defaultValue={q.customer_id ?? ""} />
      <Select label="Project" name="project_id" optional placeholder="None" options={(projects.data ?? []).map((p) => [p.id, p.title] as const)} defaultValue={q.project_id ?? ""} hint="Must belong to the same customer" />
      <Input label="Valid until" name="valid_until" type="date" optional defaultValue={q.valid_until ?? ""} />
      <QuoteItems initial={(q.items as Item[] | undefined) ?? []} />
      <div className="sm:col-span-2"><Textarea label="Notes for the customer" name="notes" optional defaultValue={q.notes} /></div>
      <div className="flex flex-wrap gap-3 sm:col-span-2">
        <Button type="submit" name="intent" value="draft" tone="quiet">{q.status === "shared" ? "Withdraw to draft" : "Save draft"}</Button>
        <Button type="submit" name="intent" value="share">{q.status === "shared" ? "Save and keep shared" : "Save and share with customer"}</Button>
      </div>
    </ActionForm>
  );
}
