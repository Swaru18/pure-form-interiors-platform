import "server-only";
import { cache } from "react";
import * as local from "@/content/catalog";
import type { Database } from "./supabase/database.types";
import { publicClient } from "./supabase/server";

type Row<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"];
export type SiteSettings = Omit<Row<"site_settings">, "id" | "updated_at">;
export type Project = local.ProjectContent;
type Db = NonNullable<ReturnType<typeof publicClient>>;

/** Launch content is used only when no database is connected, or while building without one. */
async function read<T>(query: (db: Db) => PromiseLike<{ data: unknown; error: { message: string } | null }>, fallback: T): Promise<T> {
  const db = publicClient();
  if (!db) return fallback;
  const { data, error } = await query(db);
  if (error || data === null) {
    console.error("content read failed:", error?.message);
    if (process.env.NEXT_PHASE === "phase-production-build") return fallback;
    throw new Error("Content is unavailable");
  }
  return data as T;
}

const emptySettings: SiteSettings = { statement: "Interior design for homes and workplaces", phone: null, email: null, address: null, hours: null, instagram_url: null, linkedin_url: null, facebook_url: null };
export const getSettings = cache(() => read<SiteSettings>(
  (db) => db.from("site_settings").select("statement,phone,email,address,hours,instagram_url,linkedin_url,facebook_url").eq("id", 1).single(), emptySettings));

export const getServices = cache(() => read<local.ServiceContent[]>(
  (db) => db.from("services").select("slug,title,category,summary,body,inclusions,image_url").eq("is_published", true).order("sort_order"), local.services));

type WithOrder = Omit<Project, "images"> & { images: { url: string; alt: string; sort_order?: number }[] };
export const getPortfolio = cache(async (): Promise<Project[]> => {
  const list = await read<WithOrder[]>(
    (db) => db.from("portfolio_projects").select("slug,title,kind,category,property_type,style,city,area_sqft,summary,body,cover_url,is_featured,images:project_images(url,alt,sort_order)").eq("is_published", true).order("sort_order"),
    local.portfolio);
  return list.map((p) => ({ ...p, images: [...p.images].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)) }));
});

export const getFaqs = cache(() => read(
  (db) => db.from("faqs").select("question,answer,topic").eq("is_published", true).order("sort_order"), local.faqs));
export const getTestimonials = cache(() => read<{ author_name: string; context: string; quote: string }[]>(
  (db) => db.from("testimonials").select("author_name,context,quote").eq("is_published", true).order("sort_order"), []));
export type Rate = Pick<Row<"pricing_configurations">, "category" | "finish" | "description" | "rate_min" | "rate_max">;
export const getRates = cache(() => read<Rate[]>(
  (db) => db.from("pricing_configurations").select("category,finish,description,rate_min,rate_max").eq("is_published", true).order("sort_order"), []));
