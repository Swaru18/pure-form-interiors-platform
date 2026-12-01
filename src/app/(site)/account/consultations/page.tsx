import Link from "next/link";
import { PageHead, Rows } from "@/components/admin/kit";
import { modes } from "@/content/catalog";
import { requireUser } from "@/lib/auth";
import { day, when } from "@/lib/format";

export default async function Consultations() {
  const { db, profile } = await requireUser();
  const { data } = await db.from("consultation_requests").select("*").eq("user_id", profile.id).order("created_at", { ascending: false }).limit(100);
  return <><PageHead title="Consultations" /><Rows empty={<>No consultations yet. <Link className="link" href="/consultation">Book one</Link></>} items={(data ?? []).map((c) => ({ key: c.id, title: c.project_type, sub: `${modes.find(([m]) => m === c.mode)?.[1]}, ${c.city}`, meta: c.scheduled_at ? when(c.scheduled_at) : `Requested ${day(c.preferred_date)}, ${c.preferred_slot}`, status: c.status }))} /></>;
}
