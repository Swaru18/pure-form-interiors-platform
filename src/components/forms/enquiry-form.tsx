"use client";

import { Button } from "@/components/ui/button";
import { budgetRanges, cities, propertyTypes } from "@/content/catalog";
import { sendEnquiry } from "@/lib/actions/public";
import { enquirySchema } from "@/lib/validation";
import { Input, Select, Textarea, Trap } from "./field";
import { FormMessage } from "./form-message";
import { Outcome } from "./outcome";
import { useActionForm } from "./use-action-form";

export function EnquiryForm({ services, source = "contact", preset = {}, cta = "Send enquiry" }: { services: string[]; source?: "contact" | "service" | "project" | "estimate"; preset?: Record<string, string>; cta?: string }) {
  const f = useActionForm(enquirySchema, sendEnquiry, { source, ...preset });
  if (f.result?.ok) return <Outcome title="Received." message={f.result.message} />;
  return (
    <form onSubmit={f.submit} noValidate className="relative grid gap-x-8 gap-y-7 sm:grid-cols-2">
      <Input label="Name" autoComplete="name" {...f.bind("name")} />
      <Input label="Email" type="email" autoComplete="email" {...f.bind("email")} />
      <Input label="Phone" type="tel" autoComplete="tel" {...f.bind("phone")} />
      <Select label="City" options={cities.map((c) => c.name)} {...f.bind("city")} />
      <Select label="Service" options={services} {...f.bind("service")} />
      <Select label="Property" optional options={propertyTypes} {...f.bind("property_type")} />
      <Input label="Area in sq ft" optional inputMode="numeric" {...f.bind("area_sqft")} />
      <Select label="Budget" optional options={budgetRanges} {...f.bind("budget_range")} />
      <div className="sm:col-span-2"><Textarea label="About the space" optional {...f.bind("message")} /></div>
      <Trap {...f.register("website")} />
      <div className="space-y-4 sm:col-span-2">
        <FormMessage result={f.result} />
        <Button type="submit" pending={f.pending} className="w-full sm:w-auto">{cta}</Button>
      </div>
    </form>
  );
}
