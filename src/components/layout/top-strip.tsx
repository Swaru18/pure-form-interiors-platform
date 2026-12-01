import { Mail, Phone } from "lucide-react";
import { cities } from "@/content/catalog";
import type { SiteSettings } from "@/lib/data";

/** Shows only details that exist in site settings. Nothing here is a placeholder. */
export function TopStrip({ s }: { s: SiteSettings }) {
  return (
    <div className="no-print bg-oxblood text-[0.82rem] text-cream">
      <div className="wrap flex min-h-10 flex-wrap items-center justify-between gap-x-8 gap-y-1 py-2">
        <p className="font-medium">{s.statement}</p>
        <p className="hidden lg:block">{cities.map((c) => c.name).join(", ")}</p>
        {(s.phone || s.email) && (
          <p className="flex gap-5">
            {s.phone && <a className="flex items-center gap-2 hover:text-stone" href={`tel:${s.phone.replace(/\s/g, "")}`}><Phone aria-hidden className="size-3.5" />{s.phone}</a>}
            {s.email && <a className="hidden items-center gap-2 hover:text-stone sm:flex" href={`mailto:${s.email}`}><Mail aria-hidden className="size-3.5" />{s.email}</a>}
          </p>
        )}
      </div>
    </div>
  );
}
