import { ActionButton } from "@/components/admin/action-form";
import { PageHead, Rows } from "@/components/admin/kit";
import { markAllRead } from "@/lib/actions/account";
import { requireUser } from "@/lib/auth";
import { when } from "@/lib/format";

export default async function Notifications() {
  const { db, profile } = await requireUser();
  const { data } = await db.from("notifications").select("*").eq("user_id", profile.id).order("created_at", { ascending: false }).limit(100);
  return <><PageHead title="Notifications">{data?.some((n) => !n.read_at) && <ActionButton action={markAllRead}>Mark all as read</ActionButton>}</PageHead><Rows empty="Nothing yet. Changes to your enquiries, consultations, projects and quotations appear here." items={(data ?? []).map((n) => ({ key: n.id, href: n.href ?? undefined, title: n.title, sub: n.body, meta: when(n.created_at), status: n.read_at ? undefined : "new" }))} /></>;
}
