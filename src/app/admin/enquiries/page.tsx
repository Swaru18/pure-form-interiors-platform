import { PAGE, PageHead, pageOf, Pager, Rows } from "@/components/admin/kit";
import { StatusFilter } from "@/components/admin/status-filter";
import { enquiryStatuses } from "@/lib/admin/resources";
import { requireRole, STAFF } from "@/lib/auth";
import { day } from "@/lib/format";

export default async function Enquiries({ searchParams }: { searchParams: Promise<{ status?: string; page?: string }> }) {
  const sp = await searchParams;
  const { db } = await requireRole(...STAFF);
  const page = pageOf(sp.page);
  const status = enquiryStatuses.find((s) => s === sp.status);
  let q = db.from("enquiries").select("*");
  if (status) q = q.eq("status", status);
  const { data } = await q.order("created_at", { ascending: false }).range((page - 1) * PAGE, page * PAGE);
  return (
    <>
      <PageHead title="Enquiries" />
      <StatusFilter path="/admin/enquiries" options={enquiryStatuses} current={status} />
      <Rows empty="No enquiries here." items={(data ?? []).slice(0, PAGE).map((e) => ({ key: e.id, href: `/admin/enquiries/${e.id}`, title: e.name, sub: `${e.service}, ${e.city}`, meta: day(e.created_at), status: e.status }))} />
      <Pager path="/admin/enquiries" page={page} more={(data?.length ?? 0) > PAGE} query={status ? `&status=${status}` : ""} />
    </>
  );
}
