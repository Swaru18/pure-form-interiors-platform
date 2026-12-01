import { notFound } from "next/navigation";
import { ActionForm, ConfirmButton } from "@/components/admin/action-form";
import { PageHead } from "@/components/admin/kit";
import { Fields } from "@/components/admin/resource-form";
import { Input } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { addProjectImage, deleteProjectImage, deleteResource, saveResource } from "@/lib/actions/admin";
import { resources } from "@/lib/admin/resources";
import { requireRole } from "@/lib/auth";

export default async function Edit({ params }: { params: Promise<{ resource: string; id: string }> }) {
  const { resource, id } = await params;
  if (!Object.hasOwn(resources, resource)) notFound();
  const r = resources[resource];
  const { db } = await requireRole(...r.roles);
  const isNew = id === "new";
  const row = isNew ? { sort_order: 0 } : ((await db.from(r.table).select("*").eq("id", id).maybeSingle()).data as Record<string, unknown> | null);
  if (!row) notFound();
  const images = resource === "portfolio" && !isNew ? (await db.from("project_images").select("*").eq("portfolio_project_id", id).order("sort_order")).data : null;
  return (
    <>
      <PageHead title={isNew ? `New ${r.singular}` : String((row as Record<string, unknown>)[r.label])} />
      <ActionForm action={saveResource.bind(null, resource, isNew ? null : id)} className="grid max-w-4xl gap-x-8 gap-y-7 sm:grid-cols-2">
        <Fields fields={r.fields} row={row} />
        <div className="sm:col-span-2"><Button type="submit">Save</Button></div>
      </ActionForm>
      {images && (
        <section className="mt-16 max-w-4xl"><h2 className="t-title mb-5">Gallery</h2>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">{images.map((im) => (
            // eslint-disable-next-line @next/next/no-img-element -- admin thumbnail of an arbitrary stored file
            <li key={im.id}><img src={im.url} alt={im.alt} loading="lazy" className="aspect-[4/3] w-full object-cover" /><ConfirmButton action={deleteProjectImage.bind(null, im.id)} label="Remove" title="Remove this image?" text="It will no longer appear in the project gallery." /></li>
          ))}</ul>
          <ActionForm reset action={addProjectImage.bind(null, id)} className="mt-6 grid gap-6 bg-raised p-6 sm:grid-cols-2">
            <Input label="Image" name="file" type="file" accept="image/jpeg,image/png,image/webp,image/avif" hint="Up to 8 MB" /><Input label="Order" name="sort_order" type="number" defaultValue={images.length} />
            <div className="sm:col-span-2"><Input label="Description" name="alt" hint="Read aloud to people who cannot see the image" /></div><div><Button type="submit" tone="quiet">Add image</Button></div>
          </ActionForm>
        </section>
      )}
      {!isNew && <div className="mt-14 border-t border-line pt-5"><ConfirmButton action={deleteResource.bind(null, resource, id)} label={`Delete ${r.singular}`} title={`Delete this ${r.singular}?`} text="This cannot be undone. To take it off the website and keep it, clear Published instead." /></div>}
    </>
  );
}
