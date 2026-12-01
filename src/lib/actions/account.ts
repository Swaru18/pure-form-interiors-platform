"use server";

import { revalidatePath } from "next/cache";
import { getViewer } from "@/lib/auth";
import { profileSchema } from "@/lib/validation";
import type { AdminResult } from "./admin";

const ended: AdminResult = { ok: false, message: "Your session has ended. Log in again." };

export async function saveProfile(f: FormData): Promise<AdminResult> {
  const v = await getViewer();
  if (!v) return ended;
  const p = profileSchema.safeParse(Object.fromEntries(["full_name", "phone", "city", "property_type"].map((k) => [k, String(f.get(k) ?? "")])));
  if (!p.success) return { ok: false, message: p.error.issues[0].message };
  const { error } = await v.db.from("profiles").update(p.data).eq("id", v.profile.id);
  if (error) return { ok: false, message: "Your profile was not saved. Please try again." };
  revalidatePath("/account", "layout");
  return { ok: true, message: "Profile saved." };
}
export async function respondToQuotation(id: string, f: FormData): Promise<AdminResult> {
  const v = await getViewer();
  if (!v) return ended;
  const { error } = await v.db.rpc("respond_to_quotation", { quotation_id: id, response: String(f.get("intent")), note: String(f.get("note") ?? "") });
  if (error) return { ok: false, message: "This quotation can no longer be answered. It may have expired or been updated." };
  revalidatePath("/account", "layout");
  return { ok: true, message: "Your response is recorded." };
}
export async function markAllRead(): Promise<AdminResult> {
  const v = await getViewer();
  if (!v) return ended;
  const { error } = await v.db.from("notifications").update({ read_at: new Date().toISOString() }).eq("user_id", v.profile.id).is("read_at", null);
  if (error) return { ok: false, message: "Notifications were not updated." };
  revalidatePath("/account", "layout");
  return { ok: true, message: "All marked as read." };
}
