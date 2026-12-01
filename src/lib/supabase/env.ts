import "server-only";

/** null until a Supabase project is connected. Callers must handle that honestly, never by faking success. */
export function supabaseEnv() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  return url && key ? { url, key } : null;
}
export const siteUrl = () => (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
export const NOT_CONNECTED = "This site is not connected to its database yet, so nothing was saved. Please try again later.";
