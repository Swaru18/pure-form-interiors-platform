import { ActionForm } from "@/components/admin/action-form";
import { Input, Select } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { cities, propertyTypes } from "@/content/catalog";
import { saveProfile } from "@/lib/actions/account";
import type { Profile } from "@/lib/auth";

export function ProfileForm({ p }: { p: Profile }) {
  return (
    <ActionForm action={saveProfile} className="grid max-w-3xl gap-x-8 gap-y-7 sm:grid-cols-2">
      <Input label="Name" name="full_name" autoComplete="name" defaultValue={p.full_name ?? ""} />
      <Input label="Phone" name="phone" type="tel" autoComplete="tel" defaultValue={p.phone ?? ""} />
      <Select label="City" name="city" options={cities.map((c) => c.name)} defaultValue={p.city ?? ""} optional />
      <Select label="Property" name="property_type" options={propertyTypes} defaultValue={p.property_type ?? ""} optional />
      <p className="text-muted sm:col-span-2">You sign in as {p.email}.</p>
      <div className="sm:col-span-2"><Button type="submit">Save profile</Button></div>
    </ActionForm>
  );
}
