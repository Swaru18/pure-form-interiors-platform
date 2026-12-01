import type { MetadataRoute } from "next";
import { cities } from "@/content/catalog";
import { getPortfolio, getServices } from "@/lib/data";
import { siteUrl } from "@/lib/supabase/env";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, projects] = await Promise.all([getServices(), getPortfolio()]);
  return ["", "/about", "/services", "/projects", "/process", "/estimate", "/consultation", "/locations", "/contact", "/faq", "/privacy", "/terms",
    ...services.map((s) => `/services/${s.slug}`), ...projects.map((p) => `/projects/${p.slug}`), ...cities.map((c) => `/locations/${c.slug}`),
  ].map((p) => ({ url: siteUrl() + p }));
}
