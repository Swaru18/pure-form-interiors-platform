import type { Metadata } from "next";
import Image from "next/image";
import { connection } from "next/server";
import { ConsultationForm } from "@/components/forms/consultation-form";
import { getServices } from "@/lib/data";
import { isoDay } from "@/lib/format";

export const metadata: Metadata = { title: "Book a consultation", description: "Request a video call, phone call or site visit with Pure Form Interiors." };

export default async function Consultation() {
  await connection();
  const services = await getServices();
  return (
    <div className="grid lg:grid-cols-[1fr_1.5fr]">
      <div className="relative isolate flex min-h-96 flex-col justify-end overflow-hidden bg-deep px-[clamp(1.25rem,4vw,4.5rem)] py-12 text-cream lg:sticky lg:top-16 lg:self-start lg:h-[calc(100svh-9.5rem)]">
        <Image src="/images/consult-bedroom.jpg" alt="" fill priority sizes="(min-width: 1024px) 40vw, 100vw" className="-z-10 object-cover" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-[#451c24] via-[#451c24]/60 to-transparent" />
        <h1 className="text-[clamp(2.7rem,5.4vw,5.5rem)] font-black leading-[0.92]">Start your project.</h1>
        <p className="t-sub mt-4 max-w-sm">Three short steps. We reply to confirm a time.</p>
      </div>
      <div className="px-[clamp(1.25rem,5vw,6rem)] py-14 lg:py-20"><ConsultationForm services={services.map((s) => s.title)} min={isoDay(1)} max={isoDay(90)} /></div>
    </div>
  );
}
