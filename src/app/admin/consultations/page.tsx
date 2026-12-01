import { PAGE, PageHead, pageOf, Pager, Rows } from "@/components/admin/kit";
import { StatusFilter } from "@/components/admin/status-filter";
import { consultationStatuses } from "@/lib/admin/resources";
import { requireRole, STAFF } from "@/lib/auth";
import { day, when } from "@/lib/format";

export default async function Consultations({ searchParams }: { searchParams: Promise<{ status?: string; page?: string }> }) {
  const sp = await searchParams;
  const { db } = await requireRole(...STAFF);
  const page = pageOf(sp.page);
  const status = consultationStatuses.find((s) => s === sp.status);
  let q = db.from("consultation_requests").select("*");
  if (status) q = q.eq("status", status);
  const { data } = await q.order("preferred_date", { ascending: false }).range((page - 1) * PAGE, page * PAGE);
  return (
    <>
      <PageHead title="Consultations" />
      <StatusFilter path="/admin/consultations" options={consultationStatuses} current={status} />
      <Rows empty="No consultation requests here." items={(data ?? []).slice(0, PAGE).map((c) => ({ key: c.id, href: `/admin/consultations/${c.id}`, title: c.name, sub: `${c.project_type}, ${c.city}`, meta: c.scheduled_at ? when(c.scheduled_at) : `Prefers ${day(c.preferred_date)}, ${c.preferred_slot}`, status: c.status }))} />
      <Pager path="/admin/consultations" page={page} more={(data?.length ?? 0) > PAGE} query={status ? `&status=${status}` : ""} />
    </>
  );
}
