import { notFound } from "next/navigation";
import { ActionForm } from "@/components/admin/action-form";
import { Facts, PageHead, Status } from "@/components/admin/kit";
import { Notes } from "@/components/admin/notes";
import { Input, Select } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { saveConsultation } from "@/lib/actions/admin";
import { people } from "@/lib/admin/people";
import { consultationStatuses } from "@/lib/admin/resources";
import { requireRole, STAFF } from "@/lib/auth";
import { day, istLocal, when, words } from "@/lib/format";

export default async function ConsultationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { db, profile } = await requireRole(...STAFF);
  const { data: c } = await db.from("consultation_requests").select("*").eq("id", id).maybeSingle();
  if (!c) notFound();
  const staff = await people(db, "admin", "designer", "project_manager");
  return (
    <>
      <PageHead title={c.name}><Status s={c.status} /></PageHead>
      <div className="grid gap-12 xl:grid-cols-[1.3fr_1fr]">
        <div>
          <Facts items={[["Prefers", `${day(c.preferred_date)}, ${c.preferred_slot} IST`], ["Meeting", words(c.mode)], ["Project", c.project_type], ["City", c.city], ["Property", c.property_type], ["Area", c.area_sqft && `${c.area_sqft.toLocaleString("en-IN")} sq ft`], ["Email", <a key="e" className="link" href={`mailto:${c.email}`}>{c.email}</a>], ["Phone", <a key="p" className="link" href={`tel:${c.phone}`}>{c.phone}</a>], ["Message", c.message], ["Received", when(c.created_at)]]} />
          <Notes target={{ consultation_id: id }} />
        </div>
        {profile.role !== "designer" && (
          <ActionForm action={saveConsultation.bind(null, id)} className="space-y-6 self-start bg-raised p-6">
            <Select label="Status" name="status" placeholder={null} options={consultationStatuses.map((s) => [s, words(s)] as const)} defaultValue={c.status} />
            <Input label="Date and time (IST)" name="scheduled_at" type="datetime-local" defaultValue={istLocal(c.scheduled_at) || `${c.preferred_date}T${c.preferred_slot}`} />
            <Select label="Led by" name="assigned_to" optional placeholder="Nobody yet" options={staff} defaultValue={c.assigned_to ?? ""} />
            <Button type="submit">Save</Button>
          </ActionForm>
        )}
      </div>
    </>
  );
}
