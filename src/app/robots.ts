import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/account", "/admin", "/auth", "/files"] }, sitemap: `${siteUrl()}/sitemap.xml` };
}
