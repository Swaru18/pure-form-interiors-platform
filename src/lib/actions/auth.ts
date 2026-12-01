"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { STAFF, type Role } from "@/lib/auth";
import { NOT_CONNECTED, siteUrl } from "@/lib/supabase/env";
import { safeNext } from "@/lib/safe-next";
import { userClient } from "@/lib/supabase/server";
import { fieldErrors, forgotSchema, loginSchema, resetSchema, signupSchema, type Result } from "@/lib/validation";

const invalid = (errors: Record<string, string>): Result => ({ ok: false, message: "Check the highlighted fields.", errors });

export async function login(input: unknown, next?: string): Promise<Result> {
  const p = loginSchema.safeParse(input);
  if (!p.success) return invalid(fieldErrors(p.error));
  const db = await userClient();
  if (!db) return { ok: false, message: NOT_CONNECTED };
  const { data, error } = await db.auth.signInWithPassword(p.data);
  if (error) {
    return { ok: false, message: error.code === "email_not_confirmed" ? "Confirm your email first. The link is in your inbox."
      : error.status === 429 ? "Too many attempts. Wait a few minutes and try again." : "That email and password do not match." };
  }
  const { data: profile } = await db.from("profiles").select("role,phone").eq("id", data.user.id).single();
  const home = STAFF.includes(profile?.role as Role) ? "/admin" : profile?.phone ? "/account" : "/account/profile";
  revalidatePath("/", "layout");
  redirect(safeNext(next, home));
}

export async function signup(input: unknown): Promise<Result> {
  const p = signupSchema.safeParse(input);
  if (!p.success) return invalid(fieldErrors(p.error));
  const db = await userClient();
  if (!db) return { ok: false, message: NOT_CONNECTED };
  const { email, password, full_name } = p.data;
  const { error } = await db.auth.signUp({ email, password, options: { data: { full_name }, emailRedirectTo: `${siteUrl()}/auth/confirm?next=/account/profile` } });
  if (error) {
    return { ok: false, message: error.status === 429 ? "Too many attempts. Wait a few minutes and try again."
      : error.code === "weak_password" ? "Choose a stronger password." : "We could not create the account. Please try again." };
  }
  // Same reply whether or not the address is already registered.
  return { ok: true, message: `We have sent a confirmation link to ${email}. Open it to finish creating your account.` };
}

export async function forgotPassword(input: unknown): Promise<Result> {
  const p = forgotSchema.safeParse(input);
  if (!p.success) return invalid(fieldErrors(p.error));
  const db = await userClient();
  if (!db) return { ok: false, message: NOT_CONNECTED };
  const { error } = await db.auth.resetPasswordForEmail(p.data.email, { redirectTo: `${siteUrl()}/auth/confirm?next=/reset-password` });
  if (error) return { ok: false, message: error.status === 429 ? "Too many attempts. Wait a few minutes and try again." : "We could not send the email. Please try again." };
  return { ok: true, message: "If that address has an account, a reset link is on its way." };
}

export async function resetPassword(input: unknown): Promise<Result> {
  const p = resetSchema.safeParse(input);
  if (!p.success) return invalid(fieldErrors(p.error));
  const db = await userClient();
  if (!db) return { ok: false, message: NOT_CONNECTED };
  const { error } = await db.auth.updateUser({ password: p.data.password });
  if (error) return { ok: false, message: error.code === "same_password" ? "Choose a password you have not used here before." : "This reset link has expired. Request a new one." };
  redirect("/account");
}

export async function signOut() {
  const db = await userClient();
  await db?.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}
