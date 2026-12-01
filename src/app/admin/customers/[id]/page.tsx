import { notFound } from "next/navigation";
import { ActionForm } from "@/components/admin/action-form";
import { Facts, PageHead, Rows } from "@/components/admin/kit";
import { Select } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { setRole } from "@/lib/actions/admin";
import { requireRole } from "@/lib/auth";
import { day, inr, words } from "@/lib/format";

export default async function Person({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { db, profile } = await requireRole("admin", "project_manager");
  const { data: p } = await db.from("profiles").select("*").eq("id", id).maybeSingle();
  if (!p) notFound();
  const [enq, projects, quotes] = await Promise.all([
    db.from("enquiries").select("*").eq("user_id", id).order("created_at", { ascending: false }).limit(20),
    db.from("projects").select("*").eq("customer_id", id),
    db.from("quotations").select("*").eq("customer_id", id),
  ]);
  return (
    <>
      <PageHead title={p.full_name ?? p.email} />
      <div className="grid gap-12 xl:grid-cols-[1.3fr_1fr]">
        <Facts items={[["Email", p.email], ["Phone", p.phone], ["City", p.city], ["Property", p.property_type], ["Role", words(p.role)], ["Joined", day(p.created_at)]]} />
        {profile.role === "admin" && p.id !== profile.id && (
          <ActionForm action={setRole.bind(null, id)} className="space-y-6 self-start bg-raised p-6">
            <Select label="Role" name="role" placeholder={null} options={["customer", "designer", "project_manager", "admin"].map((r) => [r, words(r)] as const)} defaultValue={p.role} hint="Staff roles can see customer information. Give them only to people who work for you." />
            <Button type="submit">Change role</Button>
          </ActionForm>
        )}
      </div>
      <section className="mt-14"><h2 className="t-title mb-4">Projects</h2><Rows empty="None." items={(projects.data ?? []).map((x) => ({ key: x.id, href: `/admin/projects/${x.id}`, title: x.title, status: x.status }))} /></section>
      <section className="mt-12"><h2 className="t-title mb-4">Quotations</h2><Rows empty="None." items={(quotes.data ?? []).map((x) => ({ key: x.id, href: `/admin/quotations/${x.id}`, title: x.title, meta: inr(x.total), status: x.status }))} /></section>
      <section className="mt-12"><h2 className="t-title mb-4">Enquiries</h2><Rows empty="None." items={(enq.data ?? []).map((x) => ({ key: x.id, href: `/admin/enquiries/${x.id}`, title: x.service, meta: day(x.created_at), status: x.status }))} /></section>
    </>
  );
}
