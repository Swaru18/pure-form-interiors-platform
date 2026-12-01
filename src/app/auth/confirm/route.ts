import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/lib/safe-next";
import { siteUrl } from "@/lib/supabase/env";
import { userClient } from "@/lib/supabase/server";

const types: EmailOtpType[] = ["email", "recovery", "signup", "email_change", "invite", "magiclink"];

/** Accepts both the token_hash links in supabase/templates and Supabase's default PKCE links. */
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  const db = await userClient();
  const hash = q.get("token_hash");
  const code = q.get("code");
  const type = types.find((t) => t === q.get("type"));
  let ok = false;
  if (db && hash && type) ok = !(await db.auth.verifyOtp({ token_hash: hash, type })).error;
  else if (db && code) ok = !(await db.auth.exchangeCodeForSession(code)).error;
  const path = ok ? safeNext(q.get("next"), type === "recovery" ? "/reset-password" : "/account") : "/login?error=link";
  return NextResponse.redirect(new URL(path, siteUrl()));
}
