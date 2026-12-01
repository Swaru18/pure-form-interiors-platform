import { notFound } from "next/navigation";
import { QuotationTable } from "@/components/account/quotation-view";
import { ActionForm } from "@/components/admin/action-form";
import { PageHead, Status } from "@/components/admin/kit";
import { QuotationForm } from "@/components/admin/quotation-form";
import type { Item } from "@/components/admin/quote-items";
import { Input } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { attachQuotationFile } from "@/lib/actions/admin";
import { requireRole, STAFF } from "@/lib/auth";
import { day } from "@/lib/format";

export default async function QuotationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { db } = await requireRole(...STAFF);
  const { data: q } = await db.from("quotations").select("*").eq("id", id).maybeSingle();
  if (!q) notFound();
  const locked = q.status === "accepted";
  return (
    <>
      <PageHead title={`Q-${q.number}`}><Status s={q.status} /></PageHead>
      {q.responded_at && <p className="mb-8 border-[1.5px] border-accent p-4">The customer responded on {day(q.responded_at)}.{q.response_note && ` “${q.response_note}”`}</p>}
      {locked ? <><h2 className="t-title mb-4">{q.title}</h2><QuotationTable items={q.items as unknown as Item[]} total={q.total} /><p className="mt-4 text-muted">Accepted quotations cannot be changed.</p></> : <QuotationForm q={q} />}
      <section className="mt-14 max-w-4xl"><h2 className="t-title mb-4">Attached file</h2>
        {q.file_path ? <p className="mb-5"><a className="link font-semibold" href={`/files/${q.file_path}`}>Download current file</a></p> : <p className="mb-5 text-muted">None. Customers can still print the quotation or save it as a PDF.</p>}
        {!locked && <ActionForm reset action={attachQuotationFile.bind(null, id)} className="space-y-5 bg-raised p-6"><Input label="File" name="file" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" hint="PDF, JPEG, PNG or WebP, up to 8 MB" /><Button type="submit" tone="quiet">{q.file_path ? "Replace file" : "Attach file"}</Button></ActionForm>}
      </section>
    </>
  );
}
