import { ActionForm } from "@/components/admin/action-form";
import { PageHead } from "@/components/admin/kit";
import { Fields } from "@/components/admin/resource-form";
import { Button } from "@/components/ui/button";
import { saveSettings } from "@/lib/actions/admin";
import { settingsFields } from "@/lib/admin/resources";
import { requireRole } from "@/lib/auth";

export default async function Settings() {
  const { db } = await requireRole("admin");
  const { data } = await db.from("site_settings").select("*").eq("id", 1).single();
  return <><PageHead title="Website settings" /><p className="mb-8 max-w-xl text-muted">These details appear in the top strip, the footer and the contact page. Anything left empty is not shown.</p><ActionForm action={saveSettings} className="grid max-w-4xl gap-x-8 gap-y-7 sm:grid-cols-2"><Fields fields={settingsFields} row={data ?? {}} /><div className="sm:col-span-2"><Button type="submit">Save settings</Button></div></ActionForm></>;
}
