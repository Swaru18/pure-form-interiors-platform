import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { Database } from "./database.types";
import { supabaseEnv } from "./env";

/** Acts as the signed-in visitor. Every query is subject to Row Level Security. */
export async function userClient() {
  // Read first, so private pages are never prerendered, even when built without credentials.
  const store = await cookies();
  const env = supabaseEnv();
  if (!env) return null;
  return createServerClient<Database>(env.url, env.key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Server Components cannot set cookies. proxy.ts refreshes the session.
        }
      },
    },
  });
}

/** Cookie-free client for published content, so public pages stay cacheable. */
export function publicClient() {
  const env = supabaseEnv();
  return env && createClient<Database>(env.url, env.key, { auth: { persistSession: false, autoRefreshToken: false } });
}
