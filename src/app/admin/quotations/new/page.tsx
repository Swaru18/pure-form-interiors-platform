import { PageHead } from "@/components/admin/kit";
import { QuotationForm } from "@/components/admin/quotation-form";
import { requireRole, STAFF } from "@/lib/auth";

export default async function NewQuotation({ searchParams }: { searchParams: Promise<{ project?: string }> }) {
  const { project } = await searchParams;
  const { db } = await requireRole(...STAFF);
  const p = project ? (await db.from("projects").select("id,title,customer_id").eq("id", project).maybeSingle()).data : null;
  return <><PageHead title="New quotation" /><QuotationForm q={p ? { project_id: p.id, customer_id: p.customer_id, title: p.title } : {}} /></>;
}
