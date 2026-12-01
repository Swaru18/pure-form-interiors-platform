import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { cities } from "@/content/catalog";
import { getServices, getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "Contact", description: "Send an enquiry to Pure Form Interiors." };

export default async function Contact() {
  const [s, services] = await Promise.all([getSettings(), getServices()]);
  const facts = ([["Phone", s.phone], ["Email", s.email], ["Address", s.address], ["Hours", s.hours]] as const).filter((f) => f[1]);
  return (
    <div className="wrap grid gap-x-16 gap-y-12 pb-24 pt-14 lg:grid-cols-[1.5fr_1fr] lg:pt-20">
      <div>
        <h1 className="t-page">Tell us about the space.</h1>
        <p className="t-sub mb-12 mt-6 max-w-lg text-muted">A few details are enough. If you would rather pick a time to talk, <Link className="link" href="/consultation">book a consultation</Link>.</p>
        <EnquiryForm services={services.map((x) => x.title)} />
      </div>
      <aside>
        <div className="relative aspect-[4/5]"><Image src="/images/contact-chair.jpg" alt="Mustard armchair beside a brass reading lamp" fill sizes="(min-width: 1024px) 38vw, 100vw" className="object-cover" /></div>
        <dl className="mt-6">
          {facts.map(([k, v]) => <div key={k} className="border-t border-line py-3"><dt className="text-sm text-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
          <div className="border-y border-line py-3"><dt className="text-sm text-muted">Cities we serve</dt><dd className="font-semibold">{cities.map((c) => c.name).join(", ")}</dd></div>
        </dl>
      </aside>
    </div>
  );
}
