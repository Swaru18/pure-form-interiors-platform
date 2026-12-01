import type { ReactNode } from "react";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { TopStrip } from "@/components/layout/top-strip";
import { getServices, getSettings } from "@/lib/data";

export const revalidate = 60;

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const [settings, services] = await Promise.all([getSettings(), getServices()]);
  const nav = services.map(({ slug, title, summary, category }) => ({ slug, title, summary, category }));
  return (
    <>
      <a href="#main" className="fixed left-4 top-2 z-[100] -translate-y-24 bg-oxblood px-4 py-3 text-cream focus:translate-y-0">Skip to content</a>
      <TopStrip s={settings} />
      <Header services={nav} phone={settings.phone} />
      <main id="main" tabIndex={-1} className="outline-none">{children}</main>
      <Footer s={settings} services={nav} />
    </>
  );
}
