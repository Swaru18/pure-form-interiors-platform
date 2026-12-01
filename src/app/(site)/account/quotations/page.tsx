import { PageHead, Rows } from "@/components/admin/kit";
import { requireUser } from "@/lib/auth";
import { day, inr } from "@/lib/format";

export default async function Quotations() {
  const { db, profile } = await requireUser();
  const { data } = await db.from("quotations").select("*").eq("customer_id", profile.id).neq("status", "draft").order("created_at", { ascending: false });
  return <><PageHead title="Quotations" /><Rows empty="No quotations have been shared with you yet." items={(data ?? []).map((q) => ({ key: q.id, href: `/account/quotations/${q.id}`, title: q.title, sub: `Q-${q.number}, ${day(q.created_at)}`, meta: inr(q.total), status: q.status }))} /></>;
}
