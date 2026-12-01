import { Textarea } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { addNote } from "@/lib/actions/admin";
import { requireRole, STAFF } from "@/lib/auth";
import { when } from "@/lib/format";
import { ActionForm } from "./action-form";

export async function Notes({ target }: { target: { enquiry_id: string } | { consultation_id: string } }) {
  const { db, profile } = await requireRole(...STAFF);
  const [[col, id]] = Object.entries(target);
  const { data } = await db.from("staff_notes").select("*").eq(col as "enquiry_id", id).order("created_at", { ascending: false });
  return (
    <section className="mt-12"><h2 className="t-title mb-4">Team notes</h2>
      {profile.role !== "designer" && <ActionForm action={addNote.bind(null, target)} reset className="mb-6 space-y-4"><Textarea name="body" label="Add a note" hint="Customers never see notes" maxLength={3000} /><Button type="submit" tone="quiet">Add note</Button></ActionForm>}
      {data?.map((n) => <article key={n.id} className="border-t border-line py-4"><p className="whitespace-pre-line">{n.body}</p><p className="mt-1 text-sm text-muted">{when(n.created_at)}</p></article>)}
    </section>
  );
}
