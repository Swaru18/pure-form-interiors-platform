import { PageHead, Rows } from "@/components/admin/kit";
import { ButtonLink } from "@/components/ui/button";
import { requireRole, STAFF } from "@/lib/auth";
import { day, inr } from "@/lib/format";

export default async function Quotations() {
  const { db } = await requireRole(...STAFF);
  const { data } = await db.from("quotations").select("*").order("created_at", { ascending: false }).limit(200);
  return <><PageHead title="Quotations"><ButtonLink href="/admin/quotations/new">New quotation</ButtonLink></PageHead><Rows empty="No quotations yet." items={(data ?? []).map((q) => ({ key: q.id, href: `/admin/quotations/${q.id}`, title: q.title, sub: `Q-${q.number}, ${day(q.created_at)}`, meta: inr(q.total), status: q.status }))} /></>;
}
