import "server-only";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import type { Database } from "./supabase/database.types";
import { userClient } from "./supabase/server";

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Role = Profile["role"];

export const getViewer = cache(async () => {
  const db = await userClient();
  if (!db) return null;
  const { data } = await db.auth.getClaims();
  const id = data?.claims?.sub;
  if (!id) return null;
  const { data: profile } = await db.from("profiles").select("*").eq("id", id).maybeSingle();
  return profile ? { db, profile } : null;
});

export async function requireUser() {
  const v = await getViewer();
  if (!v) redirect("/login");
  return v;
}

/** 404 rather than 403, so the admin area is not advertised to customers. */
export async function requireRole(...roles: Role[]) {
  const v = await requireUser();
  if (!roles.includes(v.profile.role)) notFound();
  return v;
}
export const STAFF: Role[] = ["admin", "designer", "project_manager"];
