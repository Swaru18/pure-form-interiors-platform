import { notFound } from "next/navigation";
import { ActionForm } from "@/components/admin/action-form";
import { Facts, PageHead, Status } from "@/components/admin/kit";
import { Notes } from "@/components/admin/notes";
import { Select } from "@/components/forms/field";
import { Button, ButtonLink } from "@/components/ui/button";
import { saveEnquiry } from "@/lib/actions/admin";
import { people } from "@/lib/admin/people";
import { enquiryStatuses } from "@/lib/admin/resources";
import { requireRole, STAFF } from "@/lib/auth";
import { when, words } from "@/lib/format";

export default async function EnquiryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { db, profile } = await requireRole(...STAFF);
  const { data: e } = await db.from("enquiries").select("*").eq("id", id).maybeSingle();
  if (!e) notFound();
  const staff = await people(db, "admin", "designer", "project_manager");
  return (
    <>
      <PageHead title={e.name}><Status s={e.status} /></PageHead>
      <div className="grid gap-12 xl:grid-cols-[1.3fr_1fr]">
        <div>
          <Facts items={[["Email", <a key="e" className="link" href={`mailto:${e.email}`}>{e.email}</a>], ["Phone", <a key="p" className="link" href={`tel:${e.phone}`}>{e.phone}</a>], ["City", e.city], ["Service", e.service], ["Property", e.property_type], ["Area", e.area_sqft && `${e.area_sqft.toLocaleString("en-IN")} sq ft`], ["Budget", e.budget_range], ["Message", e.message], ["Came from", words(e.source)], ["Received", when(e.created_at)], ["Account", e.user_id ? "Linked to a customer account" : "Guest"]]} />
          <Notes target={{ enquiry_id: id }} />
        </div>
        {profile.role !== "designer" && (
          <div className="space-y-8">
            <ActionForm action={saveEnquiry.bind(null, id)} className="space-y-6 bg-raised p-6">
              <Select label="Status" name="status" placeholder={null} options={enquiryStatuses.map((s) => [s, words(s)] as const)} defaultValue={e.status} />
              <Select label="Assigned to" name="assigned_to" optional placeholder="Nobody" options={staff} defaultValue={e.assigned_to ?? ""} />
              <Button type="submit">Save</Button>
            </ActionForm>
            {e.user_id ? <ButtonLink href={`/admin/projects/new?customer=${e.user_id}&city=${encodeURIComponent(e.city)}`} tone="outline">Open a project</ButtonLink> : <p className="text-muted">A project can be opened once this person has a verified account with the same email address.</p>}
          </div>
        )}
      </div>
    </>
  );
}
