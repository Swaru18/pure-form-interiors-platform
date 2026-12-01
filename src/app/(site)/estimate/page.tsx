import type { Metadata } from "next";
import Image from "next/image";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { Estimator } from "@/components/forms/estimator";
import { getRates, getServices } from "@/lib/data";

export const metadata: Metadata = { title: "Budget estimate", description: "Plan a budget for your interior project." };

export default async function Estimate() {
  const [rates, services] = await Promise.all([getRates(), getServices()]);
  return (
    <>
      <section className="wrap grid items-end gap-8 pb-12 pt-14 lg:grid-cols-[1.6fr_1fr] lg:pt-20">
        <div><h1 className="t-page">Know the number before you begin.</h1><p className="t-sub mt-6 max-w-xl text-muted">{rates.length ? "Set the area to see an indicative range, then send us the details for an itemised quotation." : "Describe the space and our team will prepare a considered estimate. We do not publish guesswork, so there is no instant figure here."}</p></div>
        <div className="relative aspect-[16/9]"><Image src="/images/estimate-dining.jpg" alt="Dining table with mustard chairs in a pale blue room" fill priority sizes="(min-width: 1024px) 36vw, 100vw" className="object-cover" /></div>
      </section>
      {rates.length > 0 && <section className="wrap"><Estimator rates={rates} /></section>}
      <section className="wrap section grid gap-12 lg:grid-cols-[1fr_1.6fr]"><h2 className="t-section">Tell us about it.</h2><EnquiryForm services={services.map((s) => s.title)} source="estimate" cta="Request an estimate" /></section>
    </>
  );
}
