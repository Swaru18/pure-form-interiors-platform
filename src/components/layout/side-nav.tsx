"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function SideNav({ items, label, dark }: { items: [string, string][]; label: string; dark?: boolean }) {
  const path = usePathname();
  const best = items.map(([h]) => h).filter((h) => path === h || path.startsWith(h + "/")).sort((a, b) => b.length - a.length)[0];
  return (
    <nav aria-label={label} className="-mx-5 flex gap-1 overflow-x-auto px-5 lg:mx-0 lg:block lg:px-0">
      {items.map(([href, text]) => (
        <Link key={href} href={href} aria-current={href === best ? "page" : undefined}
          className={`relative block min-h-11 shrink-0 px-4 py-2.5 font-semibold transition-colors ${href === best ? (dark ? "bg-cream text-deep" : "bg-oxblood text-cream") : dark ? "text-cream/85 hover:bg-oxblood" : "hover:bg-bg2"}`}>{text}</Link>
      ))}
    </nav>
  );
}
