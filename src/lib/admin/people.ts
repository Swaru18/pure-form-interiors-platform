import "server-only";
import type { getViewer, Role } from "@/lib/auth";

type Db = NonNullable<Awaited<ReturnType<typeof getViewer>>>["db"];
/** Options for a person select, limited to what this viewer's role can read. */
export async function people(db: Db, ...roles: Role[]): Promise<[string, string][]> {
  const { data } = await db.from("profiles").select("id,full_name,email").in("role", roles).order("full_name").limit(500);
  return (data ?? []).map((p) => [p.id, p.full_name ? `${p.full_name} (${p.email})` : p.email]);
}
