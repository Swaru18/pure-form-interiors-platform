import { notFound } from "next/navigation";
import { ActionForm } from "@/components/admin/action-form";
import { PageHead, Status } from "@/components/admin/kit";
import type { Item } from "@/components/admin/quote-items";
import { QuotationTable } from "@/components/account/quotation-view";
import { PrintButton } from "@/components/account/print-button";
import { Textarea } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { respondToQuotation } from "@/lib/actions/account";
import { requireUser } from "@/lib/auth";
import { day, isoDay } from "@/lib/format";

export default async function QuotationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { db, profile } = await requireUser();
  const { data: q } = await db.from("quotations").select("*").eq("id", id).eq("customer_id", profile.id).neq("status", "draft").maybeSingle();
  if (!q) notFound();
  const expired = q.valid_until !== null && q.valid_until < isoDay();
  return (
    <>
      <PageHead title={q.title}><Status s={q.status} /></PageHead>
      <p className="mb-8 text-muted">Pure Form Interiors, quotation Q-{q.number}, {day(q.created_at)}{q.valid_until && `. Valid until ${day(q.valid_until)}`}</p>
      <QuotationTable items={q.items as unknown as Item[]} total={q.total} />
      {q.notes && <p className="mt-6 max-w-2xl whitespace-pre-line text-muted">{q.notes}</p>}
      <div className="no-print mt-8 flex flex-wrap gap-6">{q.file_path && <a className="link font-semibold" href={`/files/${q.file_path}`}>Download attached file</a>}<PrintButton /></div>
      {q.status === "shared" ? (
        <ActionForm action={respondToQuotation.bind(null, q.id)} className="no-print mt-12 max-w-2xl space-y-6 bg-raised p-7">
          <h2 className="t-title">Your response</h2>
          {expired && <p>This quotation has passed its validity date, so it cannot be accepted. You can ask for it to be revised.</p>}
          <Textarea name="note" label="Message" optional maxLength={2000} />
          <div className="flex flex-wrap gap-3">
            {!expired && <Button type="submit" name="intent" value="accepted">Accept quotation</Button>}
            <Button type="submit" name="intent" value="revision_requested" tone="quiet">Ask for changes</Button>
            <Button type="submit" name="intent" value="declined" tone="quiet">Decline</Button>
          </div>
        </ActionForm>
      ) : q.responded_at && <p className="mt-10 border-t border-line pt-5">You responded on {day(q.responded_at)}.{q.response_note && ` “${q.response_note}”`}</p>}
    </>
  );
}
