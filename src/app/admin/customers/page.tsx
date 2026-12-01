import { PAGE, PageHead, pageOf, Pager, Rows } from "@/components/admin/kit";
import { requireRole } from "@/lib/auth";
import { day, words } from "@/lib/format";

export default async function People({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = pageOf((await searchParams).page);
  const { db } = await requireRole("admin", "project_manager");
  const { data } = await db.from("profiles").select("*").order("created_at", { ascending: false }).range((page - 1) * PAGE, page * PAGE);
  return <><PageHead title="People" /><Rows empty="Nobody has signed up yet." items={(data ?? []).slice(0, PAGE).map((p) => ({ key: p.id, href: `/admin/customers/${p.id}`, title: p.full_name ?? p.email, sub: p.email, meta: `${words(p.role)}, joined ${day(p.created_at)}` }))} /><Pager path="/admin/customers" page={page} more={(data?.length ?? 0) > PAGE} /></>;
}
