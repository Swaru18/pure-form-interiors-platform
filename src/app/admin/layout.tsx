import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { SideNav } from "@/components/layout/side-nav";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { signOut } from "@/lib/actions/auth";
import { requireRole, STAFF, type Role } from "@/lib/auth";
import { words } from "@/lib/format";

export const metadata: Metadata = { title: { default: "Studio", template: "%s | Pure Form studio" }, robots: { index: false } };

const nav: [string, string, Role[]][] = [
  ["/admin", "Overview", STAFF], ["/admin/leads", "Leads", ["admin", "project_manager"]], ["/admin/enquiries", "Enquiries", STAFF],
  ["/admin/consultations", "Consultations", STAFF], ["/admin/calendar", "Calendar", STAFF], ["/admin/projects", "Projects", STAFF],
  ["/admin/quotations", "Quotations", STAFF], ["/admin/customers", "People", ["admin", "project_manager"]],
  ["/admin/content/portfolio", "Portfolio", ["admin", "designer"]], ["/admin/content/services", "Services", ["admin"]],
  ["/admin/content/testimonials", "Testimonials", ["admin"]], ["/admin/content/faqs", "Questions", ["admin"]],
  ["/admin/content/pricing", "Estimate rates", ["admin"]], ["/admin/settings", "Website settings", ["admin"]], ["/admin/profile", "Profile", STAFF],
];

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const { profile } = await requireRole(...STAFF);
  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[17rem_1fr]">
      <aside className="bg-deep px-5 py-5 text-cream lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col lg:overflow-y-auto">
        <div className="mb-4 flex items-center justify-between lg:mb-8"><Link href="/" aria-label="Pure Form Interiors website"><Logo className="h-7" /></Link><ThemeToggle /></div>
        <SideNav dark label="Studio" items={nav.filter(([, , r]) => r.includes(profile.role)).map(([h, t]) => [h, t])} />
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm lg:mt-auto lg:px-4 lg:pt-6"><span>{profile.full_name ?? profile.email}, {words(profile.role).toLowerCase()}</span><form action={signOut}><button className="link min-h-11">Log out</button></form></div>
      </aside>
      <main id="main" className="min-w-0 px-5 py-8 sm:px-8 lg:px-14 lg:py-12">{children}</main>
    </div>
  );
}
