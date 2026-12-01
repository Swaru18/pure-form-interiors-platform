import Link from "next/link";
import { PageHead, Rows } from "@/components/admin/kit";
import { requireUser } from "@/lib/auth";
import { day } from "@/lib/format";

export default async function Enquiries() {
  const { db, profile } = await requireUser();
  const { data } = await db.from("enquiries").select("*").eq("user_id", profile.id).order("created_at", { ascending: false }).limit(100);
  return <><PageHead title="Enquiries" /><Rows empty={<>You have not sent an enquiry. <Link className="link" href="/contact">Send one</Link></>} items={(data ?? []).map((e) => ({ key: e.id, title: e.service, sub: `${e.city}${e.property_type ? `, ${e.property_type.toLowerCase()}` : ""}`, meta: day(e.created_at), status: e.status === "new" ? "received" : e.status === "lost" ? "closed" : e.status }))} /></>;
}
