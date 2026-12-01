import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { PURE_FORM_PATH, WORDMARK_WIDTH } from "@/components/brand/wordmark";
import { cities } from "@/content/catalog";
import type { SiteSettings } from "@/lib/data";
import { ToTop } from "./to-top";

export function Footer({ s, services }: { s: SiteSettings; services: { slug: string; title: string }[] }) {
  const cols: [string, [string, string][]][] = [
    ["Studio", [["/about", "About"], ["/projects", "Projects"], ["/process", "Our process"], ["/faq", "Questions"], ["/estimate", "Budget estimate"], ["/contact", "Contact"]]],
    ["Services", services.map((x) => [`/services/${x.slug}`, x.title])],
    ["Locations", cities.map((c) => [`/locations/${c.slug}`, c.name])],
  ];
  const social = [["Instagram", s.instagram_url], ["LinkedIn", s.linkedin_url], ["Facebook", s.facebook_url]].filter((x): x is [string, string] => Boolean(x[1]));
  return (
    <footer className="relative overflow-hidden bg-[#2a1217] text-cream">
      <div className="wrap grid gap-x-10 gap-y-12 pt-16 sm:grid-cols-2 lg:grid-cols-[1.7fr_1fr_1fr_1fr] lg:pt-24">
        <div>
          <Logo className="h-12" />
          <p className="mt-6 max-w-sm text-cream/80">Residential and commercial interiors across six cities in Maharashtra.</p>
          <div className="mt-6 space-y-1">
            {s.phone && <p><a className="link" href={`tel:${s.phone.replace(/\s/g, "")}`}>{s.phone}</a></p>}
            {s.email && <p><a className="link" href={`mailto:${s.email}`}>{s.email}</a></p>}
            {s.address && <p className="max-w-xs text-cream/80">{s.address}</p>}
            {social.length > 0 && <p className="flex gap-5 pt-2">{social.map(([n, u]) => <a key={n} className="link" href={u} rel="noreferrer" target="_blank">{n}</a>)}</p>}
          </div>
          <Link href="/consultation" className="link mt-6 inline-block font-semibold">Book a consultation</Link>
        </div>
        {cols.map(([title, links]) => (
          <nav key={title} aria-label={title}>
            <p className="font-display text-lg font-extrabold">{title}</p>
            <ul className="mt-4">
              {links.map(([href, label]) => <li key={href}><Link href={href} className="inline-block py-1.5 text-cream/80 transition-[color,translate] duration-300 hover:translate-x-1.5 hover:text-cream">{label}</Link></li>)}
            </ul>
          </nav>
        ))}
      </div>
      <div className="wrap mt-16 flex items-end justify-between gap-6">
        <p className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-cream/75">
          <span>© Pure Form Interiors</span>
          <Link href="/privacy" className="hover:text-cream">Privacy</Link>
          <Link href="/terms" className="hover:text-cream">Terms</Link>
        </p>
        <ToTop />
      </div>
      <svg viewBox={`0 0 ${WORDMARK_WIDTH} 27`} className="mt-8 block w-full translate-y-px px-[clamp(1.25rem,4vw,4.5rem)] text-oxblood" fill="currentColor" aria-hidden><path d={PURE_FORM_PATH} /></svg>
    </footer>
  );
}
