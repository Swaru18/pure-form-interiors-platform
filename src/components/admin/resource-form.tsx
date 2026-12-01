import { Input, Select, Textarea } from "@/components/forms/field";
import type { FieldDef } from "@/lib/admin/resources";
import { Check } from "./kit";

export function Fields({ fields, row }: { fields: FieldDef[]; row: Record<string, unknown> }) {
  return fields.map((d) => {
    const v = row[d.name];
    const text = v == null ? "" : String(v);
    const p = { name: d.name, label: d.label, hint: d.hint, optional: d.optional, defaultValue: text };
    if (d.type === "checkbox") return <div key={d.name} className="sm:col-span-2"><Check name={d.name} label={d.label} hint={d.hint} defaultChecked={v === true} /></div>;
    if (d.type === "textarea") return <div key={d.name} className="sm:col-span-2"><Textarea {...p} /></div>;
    if (d.type === "lines") return <div key={d.name} className="sm:col-span-2"><Textarea {...p} rows={6} defaultValue={Array.isArray(v) ? v.join("\n") : ""} /></div>;
    if (d.type === "select") return <Select key={d.name} {...p} options={d.options ?? []} />;
    if (d.type === "image") return (
      <div key={d.name} className="sm:col-span-2">
        <input type="hidden" name={d.name} value={text} />
        {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail of an arbitrary stored file */}
        {text && <img src={text} alt="" className="mb-3 h-40 w-auto object-cover" />}
        <Input type="file" name={`${d.name}_file`} label={d.label} accept="image/jpeg,image/png,image/webp,image/avif" hint="JPEG, PNG, WebP or AVIF, up to 8 MB" />
      </div>
    );
    return <Input key={d.name} {...p} type={d.type === "number" ? "number" : "text"} />;
  });
}
