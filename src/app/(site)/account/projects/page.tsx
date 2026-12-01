import { PageHead, Rows } from "@/components/admin/kit";
import { requireUser } from "@/lib/auth";
import { day } from "@/lib/format";

export default async function Projects() {
  const { db, profile } = await requireUser();
  const { data } = await db.from("projects").select("*").eq("customer_id", profile.id).order("created_at", { ascending: false });
  return <><PageHead title="My projects" /><Rows empty="No project has been opened for you yet." items={(data ?? []).map((p) => ({ key: p.id, href: `/account/projects/${p.id}`, title: p.title, sub: p.city, meta: `Target ${day(p.target_date)}`, status: p.status }))} /></>;
}
