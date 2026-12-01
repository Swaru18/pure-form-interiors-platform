"use client";

import { ChevronDown, Menu, UserRound, X } from "lucide-react";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog, NavigationMenu } from "radix-ui";
import { useState } from "react";
import { Logo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";
import { Magnetic, ScrollProgress } from "@/components/motion/effects";
import { ThemeToggle } from "./theme-toggle";

type NavService = { slug: string; title: string; summary: string; category: string };
const items = [["/", "Home"], ["/about", "About"], ["/services", "Services"], ["/projects", "Projects"], ["/process", "Our process"], ["/contact", "Contact"]] as const;

export function Header({ services, phone }: { services: NavService[]; phone: string | null }) {
  const path = usePathname();
  const [compact, setCompact] = useState(false);
  const [menu, setMenu] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (v) => setCompact((c) => (c ? v > 30 : v > 90)));
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  return (
    <header className={`sticky top-0 z-50 border-b bg-bg transition-[border-color,box-shadow,background-color,margin] duration-300 ease-form ${compact ? "border-line mb-4 shadow-[0_10px_30px_-18px_rgb(41_35_33/0.5)] lg:mb-12" : "border-transparent"}`}>
      <div className={`wrap flex items-center justify-between gap-6 transition-[height] duration-300 ease-form ${compact ? "h-16" : "h-20 lg:h-28"}`}>
        <Link href="/" aria-label="Pure Form Interiors, home" className="shrink-0 text-brand-ink">
          <Logo className={`hidden transition-[height] duration-300 ease-form sm:inline-flex ${compact ? "h-9" : "h-11 lg:h-[3.4rem]"}`} />
          <span className="block sm:hidden"><Logo className="h-9" /></span>
        </Link>

        <NavigationMenu.Root className="hidden xl:block" aria-label="Main" delayDuration={80}>
          <NavigationMenu.List className="flex items-center gap-1">
            {items.map(([href, label]) => (
              <NavigationMenu.Item key={href}>
                {href === "/services" ? (
                  <>
                    <NavigationMenu.Trigger className={linkCls}>
                      {label}<ChevronDown aria-hidden className="size-4 transition-transform duration-300 group-data-[state=open]:rotate-180" />
                      {active(href) && <Indicator />}
                    </NavigationMenu.Trigger>
                    <NavigationMenu.Content><Mega services={services} /></NavigationMenu.Content>
                  </>
                ) : (
                  <NavigationMenu.Link asChild active={active(href)}>
                    <Link href={href} className={linkCls}>{label}{active(href) && <Indicator />}</Link>
                  </NavigationMenu.Link>
                )}
              </NavigationMenu.Item>
            ))}
          </NavigationMenu.List>
          <div className="absolute inset-x-0 top-full">
            <NavigationMenu.Viewport className="mega w-full overflow-hidden border-y border-line bg-raised shadow-2xl" />
          </div>
        </NavigationMenu.Root>

        <div className="flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          <Link href="/account" aria-label="Your account" className="hidden size-11 place-items-center transition-colors hover:bg-bg2 sm:grid"><UserRound className="size-5" /></Link>
          <Magnetic className="hidden md:block"><ButtonLink href="/consultation" className={compact ? "min-h-11! py-2!" : ""}>Start your project</ButtonLink></Magnetic>
          <Dialog.Root open={menu} onOpenChange={setMenu}>
            <Dialog.Trigger aria-label="Open menu" className="grid size-11 place-items-center xl:hidden"><Menu className="size-6" /></Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Content aria-describedby={undefined} className="sheet fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-deep text-cream">
                <Dialog.Title className="sr-only">Menu</Dialog.Title>
                <div className="wrap flex h-20 shrink-0 items-center justify-between">
                  <Logo className="h-9" />
                  <div className="flex">
                    <ThemeToggle />
                    <Dialog.Close aria-label="Close menu" className="grid size-11 place-items-center"><X className="size-6" /></Dialog.Close>
                  </div>
                </div>
                <nav aria-label="Mobile" className="wrap flex-1 py-4">
                  {items.map(([href, label], i) => (
                    <motion.div key={href} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 + i * 0.05, duration: 0.5, ease: [0.22, 0.8, 0.18, 1] }}>
                      <Link href={href} onClick={() => setMenu(false)} aria-current={active(href) ? "page" : undefined}
                        className={`block border-b border-cream/15 py-3 font-display text-[clamp(1.9rem,8.5vw,3rem)] font-extrabold leading-tight tracking-tight ${active(href) ? "text-brass" : ""}`}>{label}</Link>
                    </motion.div>
                  ))}
                </nav>
                <div className="wrap grid gap-3 pb-8 sm:grid-cols-2">
                  <Link href="/consultation" onClick={() => setMenu(false)} className="bg-cream px-6 py-4 text-center font-semibold text-deep">Start your project</Link>
                  <Link href="/account" onClick={() => setMenu(false)} className="border border-cream/40 px-6 py-4 text-center font-semibold">Your account</Link>
                  {phone && <a href={`tel:${phone.replace(/\s/g, "")}`} className="py-2 text-cream/80">Call {phone}</a>}
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
      <ScrollProgress />
    </header>
  );
}

const linkCls = "group relative flex min-h-11 items-center gap-1 px-3.5 text-[0.94rem] font-semibold transition-colors hover:text-brand-ink 2xl:px-4";
const Indicator = () => <motion.span layoutId="nav-indicator" aria-hidden className="absolute inset-x-3.5 bottom-1 h-[3px] bg-clay 2xl:inset-x-4" transition={{ type: "spring", stiffness: 420, damping: 36 }} />;

function Mega({ services }: { services: NavService[] }) {
  const group = (c: string) => services.filter((s) => s.category === c);
  return (
    <div className="wrap grid grid-cols-[1fr_1fr_1.1fr] gap-12 py-10">
      {([["residential", "For homes"], ["commercial", "For business"]] as const).map(([key, label]) => (
        <div key={key}>
          <p className="t-title font-display font-extrabold tracking-tight">{label}</p>
          <ul className="mt-5">
            {group(key).map((s) => (
              <li key={s.slug} className="border-t border-line">
                <NavigationMenu.Link asChild>
                  <Link href={`/services/${s.slug}`} className="group/l block py-3.5">
                    <span className="block font-semibold transition-transform duration-300 group-hover/l:translate-x-2 group-hover/l:text-brand-ink">{s.title}</span>
                    <span className="block text-sm text-muted">{s.summary}</span>
                  </Link>
                </NavigationMenu.Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <NavigationMenu.Link asChild>
        <Link href="/services" className="group/m relative block min-h-72 overflow-hidden bg-deep text-cream">
          <Image src="/images/mega-pavilion.jpg" alt="" fill sizes="36vw" className="object-cover opacity-75 transition-transform duration-700 group-hover/m:scale-105" />
          <span className="absolute inset-x-0 bottom-0 bg-oxblood px-6 py-5 font-display text-2xl font-extrabold tracking-tight">See every service</span>
        </Link>
      </NavigationMenu.Link>
    </div>
  );
}
