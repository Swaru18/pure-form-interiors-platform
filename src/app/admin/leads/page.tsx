import Link from "next/link";
import { PageHead } from "@/components/admin/kit";
import { enquiryStatuses } from "@/lib/admin/resources";
import { requireRole } from "@/lib/auth";
import { day, words } from "@/lib/format";

export default async function Leads() {
  const { db } = await requireRole("admin", "project_manager");
  const { data } = await db.from("enquiries").select("*").order("created_at", { ascending: false }).limit(300);
  return (
    <>
      <PageHead title="Leads" />
      <div className="-mx-5 flex gap-4 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8 lg:mx-0 lg:px-0" tabIndex={0} role="group" aria-label="Pipeline">
        {enquiryStatuses.map((s) => {
          const list = (data ?? []).filter((e) => e.status === s);
          return (
            <section key={s} className="w-72 shrink-0 bg-bg2 p-4">
              <h2 className="flex justify-between text-lg font-extrabold tracking-tight"><span>{words(s)}</span><span className="tnum">{list.length}</span></h2>
              <ul className="mt-4 space-y-2">{list.map((e) => <li key={e.id}><Link href={`/admin/enquiries/${e.id}`} className="block bg-raised p-4 transition-[translate] duration-300 hover:-translate-y-1"><span className="block truncate font-semibold">{e.name}</span><span className="block text-sm text-muted">{e.service}, {e.city}</span><span className="block text-sm text-muted">{e.budget_range ? `${e.budget_range}, ` : ""}{day(e.created_at)}</span></Link></li>)}</ul>
            </section>
          );
        })}
      </div>
      {data?.length === 300 && <p className="mt-4 text-muted">Showing the 300 most recent leads. <Link className="link" href="/admin/enquiries">See all enquiries</Link></p>}
    </>
  );
}
