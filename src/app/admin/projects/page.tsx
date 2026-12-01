import { PageHead, Rows } from "@/components/admin/kit";
import { ButtonLink } from "@/components/ui/button";
import { requireRole, STAFF } from "@/lib/auth";
import { day } from "@/lib/format";

export default async function Projects() {
  const { db, profile } = await requireRole(...STAFF);
  const { data } = await db.from("projects").select("*").order("updated_at", { ascending: false }).limit(200);
  return <><PageHead title="Projects">{profile.role !== "designer" && <ButtonLink href="/admin/projects/new">New project</ButtonLink>}</PageHead><Rows empty="No projects yet." items={(data ?? []).map((p) => ({ key: p.id, href: `/admin/projects/${p.id}`, title: p.title, sub: p.city, meta: `Target ${day(p.target_date)}`, status: p.status }))} /></>;
}
