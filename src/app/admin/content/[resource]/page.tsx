import { notFound } from "next/navigation";
import { PageHead, Rows } from "@/components/admin/kit";
import { ButtonLink } from "@/components/ui/button";
import { resources } from "@/lib/admin/resources";
import { requireRole } from "@/lib/auth";
import { words } from "@/lib/format";

export default async function List({ params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params;
  if (!Object.hasOwn(resources, resource)) notFound();
  const r = resources[resource];
  const { db } = await requireRole(...r.roles);
  const { data, error } = await db.from(r.table).select("*").order("sort_order").limit(500);
  if (error) throw new Error("Content is unavailable");
  const list = data as unknown as Record<string, string>[];
  return <><PageHead title={r.title}><ButtonLink href={`/admin/content/${resource}/new`}>Add {r.singular}</ButtonLink></PageHead><Rows empty={`Nothing here yet. Add the first ${r.singular}.`} items={list.map((x) => ({ key: x.id, href: `/admin/content/${resource}/${x.id}`, title: x[r.label], sub: words(x[r.detail] ?? ""), meta: x[r.flag] ? "Published" : "Hidden" }))} /></>;
}
