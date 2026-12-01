"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { consultationStatuses, enquiryStatuses, milestoneStatuses, projectStatuses, resources, settingsFields, type FieldDef } from "@/lib/admin/resources";
import { getViewer, STAFF, type Role } from "@/lib/auth";
import { inspect } from "@/lib/upload";

export type AdminResult = { ok: boolean; message: string; href?: string };
type Viewer = NonNullable<Awaited<ReturnType<typeof getViewer>>>;
const fail = (message: string): AdminResult => ({ ok: false, message });
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const orNull = (f: FormData, k: string) => str(f, k) || null;
const uuid = z.uuid();
const isId = (v: string) => uuid.safeParse(v).success;

function explain(e: { code?: string; message: string }) {
  if (e.message.includes("completed_needs_approval")) return "A completed project needs client approval before it can be published.";
  if (e.message.includes("published_needs_approval")) return "A testimonial needs client approval before it can be published.";
  if (e.message.includes("no_double_booking")) return "That person already has a confirmed consultation at this time.";
  if (e.message.includes("confirmed_has_time")) return "Set a date and time before confirming.";
  if (e.code === "23505") return "Another record already uses that value.";
  if (e.code === "23514") return "A value is not allowed. Check the fields and try again.";
  if (e.code === "42501" || e.code === "PGRST116") return "You do not have permission to change this record.";
  console.error("admin action failed:", e.code, e.message);
  return "The change was not saved. Please try again.";
}

/** Role check, then the work, then refresh. RLS enforces the same rules again in the database. */
async function run(roles: Role[], work: (v: Viewer) => Promise<AdminResult>): Promise<AdminResult> {
  const v = await getViewer();
  if (!v) return fail("Your session has ended. Log in again.");
  if (!roles.includes(v.profile.role)) return fail("You do not have permission to do this.");
  const r = await work(v);
  if (r.ok) revalidatePath("/", "layout");
  return r;
}
/** An update that touches no row was blocked by RLS, or the record has gone. */
function settle(res: { data: unknown[] | null; error: { code?: string; message: string } | null }, message: string, href?: string): AdminResult {
  if (res.error) return fail(explain(res.error));
  if (!res.data?.length) return fail("You do not have permission to change this record, or it no longer exists.");
  return { ok: true, message, href };
}

async function parse(v: Viewer, fields: FieldDef[], f: FormData) {
  const row: Record<string, unknown> = {};
  for (const d of fields) {
    const raw = str(f, d.name);
    if (d.type === "checkbox") row[d.name] = f.get(d.name) === "on";
    else if (d.type === "lines") row[d.name] = raw.split("\n").map((x) => x.trim()).filter(Boolean);
    else if (d.type === "image") {
      const file = f.get(`${d.name}_file`);
      if (file instanceof File && file.size) {
        const up = await uploadImage(v, file);
        if ("error" in up) return { error: up.error };
        row[d.name] = up.url;
      } else if (/^\/images\/[\w-]+\.jpg$/.test(raw) || raw.startsWith(publicPrefix(v))) row[d.name] = raw;
      else return { error: `${d.label}: choose an image to upload.` };
    } else if (!raw) {
      if (!d.optional) return { error: `${d.label} is required.` };
      row[d.name] = d.type === "textarea" || d.name === "context" || d.name === "description" ? "" : null;
    } else if (d.type === "number") {
      if (!Number.isInteger(Number(raw))) return { error: `${d.label} must be a whole number.` };
      row[d.name] = Number(raw);
    } else if (d.type === "select" && !d.options?.some(([o]) => o === raw)) return { error: `${d.label} is not valid.` };
    else if (d.name === "slug" && !/^[a-z0-9-]{2,80}$/.test(raw)) return { error: "Web address may use lowercase letters, numbers and hyphens." };
    else if (d.name.endsWith("_url") && !raw.startsWith("https://")) return { error: `${d.label} must start with https://` };
    else row[d.name] = raw.slice(0, 5000);
  }
  return { row };
}
const publicPrefix = (v: Viewer) => v.db.storage.from("portfolio").getPublicUrl("").data.publicUrl;
async function uploadImage(v: Viewer, file: File) {
  const info = await inspect(file, "image");
  if ("error" in info) return { error: info.error! };
  const { error } = await v.db.storage.from("portfolio").upload(info.name, file, { contentType: info.mime });
  if (error) { console.error("upload failed:", error.message); return { error: "The image could not be uploaded." }; }
  return { url: v.db.storage.from("portfolio").getPublicUrl(info.name).data.publicUrl };
}
async function uploadDocument(v: Viewer, folder: string, file: FormDataEntryValue | null) {
  if (!(file instanceof File) || !file.size) return { error: "Choose a file to upload." };
  const info = await inspect(file, "document");
  if ("error" in info) return { error: info.error! };
  const path = `${folder}/${info.name}`;
  const { error } = await v.db.storage.from("documents").upload(path, file, { contentType: info.mime });
  if (error) { console.error("upload failed:", error.message); return { error: "The file could not be uploaded." }; }
  return { path };
}

// ------------------------------------------------------------------ content
export async function saveResource(key: string, id: string | null, f: FormData) {
  const res = Object.hasOwn(resources, key) ? resources[key] : null;
  if (!res) return fail("Unknown content type.");
  return run(res.roles, async (v) => {
    const p = await parse(v, res.fields, f);
    if (p.error) return fail(p.error);
    const q = id ? v.db.from(res.table).update(p.row as never).eq("id", id).select("id") : v.db.from(res.table).insert(p.row as never).select("id");
    const out = await q;
    const newId = (out.data as { id: string }[] | null)?.[0]?.id;
    return settle(out, "Saved.", id ? undefined : `/admin/content/${key}/${newId}`);
  });
}
export async function deleteResource(key: string, id: string) {
  const res = Object.hasOwn(resources, key) ? resources[key] : null;
  if (!res) return fail("Unknown content type.");
  return run(res.roles, async (v) => settle(await v.db.from(res.table).delete().eq("id", id).select("id"), "Deleted.", `/admin/content/${key}`));
}
export async function addProjectImage(id: string, f: FormData) {
  return run(["admin", "designer"], async (v) => {
    const alt = str(f, "alt");
    if (!alt) return fail("Describe the image for people who cannot see it.");
    const file = f.get("file");
    if (!(file instanceof File) || !file.size) return fail("Choose an image.");
    const up = await uploadImage(v, file);
    if ("error" in up) return fail(up.error!);
    return settle(await v.db.from("project_images").insert({ portfolio_project_id: id, url: up.url, alt, sort_order: Number(str(f, "sort_order")) || 0 }).select("id"), "Image added.");
  });
}
export async function deleteProjectImage(id: string) {
  return run(["admin", "designer"], async (v) => settle(await v.db.from("project_images").delete().eq("id", id).select("id"), "Image removed."));
}
export async function saveSettings(f: FormData) {
  return run(["admin"], async (v) => {
    const p = await parse(v, settingsFields, f);
    if (p.error) return fail(p.error);
    return settle(await v.db.from("site_settings").update(p.row as never).eq("id", 1).select("id"), "Settings saved.");
  });
}

// -------------------------------------------------------------------- leads
const LEADS: Role[] = ["admin", "project_manager"];
export async function saveEnquiry(id: string, f: FormData) {
  return run(LEADS, async (v) => {
    const status = z.enum(enquiryStatuses).safeParse(str(f, "status"));
    if (!status.success) return fail("Choose a status.");
    return settle(await v.db.from("enquiries").update({ status: status.data, assigned_to: orNull(f, "assigned_to") }).eq("id", id).select("id"), "Enquiry updated.");
  });
}
export async function addNote(target: { enquiry_id?: string; consultation_id?: string }, f: FormData) {
  return run(LEADS, async (v) => {
    const body = str(f, "body").slice(0, 3000);
    if (!body) return fail("Write a note first.");
    const { enquiry_id = null, consultation_id = null } = target;
    return settle(await v.db.from("staff_notes").insert({ enquiry_id, consultation_id, body, author_id: v.profile.id }).select("id"), "Note added.");
  });
}
export async function saveConsultation(id: string, f: FormData) {
  return run(LEADS, async (v) => {
    const status = z.enum(consultationStatuses).safeParse(str(f, "status"));
    if (!status.success) return fail("Choose a status.");
    const at = str(f, "scheduled_at");
    if (at && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(at)) return fail("Enter a valid date and time.");
    return settle(await v.db.from("consultation_requests").update({ status: status.data, assigned_to: orNull(f, "assigned_to"), scheduled_at: at ? `${at}:00+05:30` : null }).eq("id", id).select("id"), "Consultation updated.");
  });
}

// ----------------------------------------------------------------- projects
export async function saveProject(id: string | null, f: FormData) {
  return run(LEADS, async (v) => {
    const status = z.enum(projectStatuses).safeParse(str(f, "status"));
    const row = { title: str(f, "title"), customer_id: str(f, "customer_id"), designer_id: orNull(f, "designer_id"), manager_id: orNull(f, "manager_id"), city: str(f, "city"), summary: str(f, "summary"), start_date: orNull(f, "start_date"), target_date: orNull(f, "target_date") };
    if (!row.title || !isId(row.customer_id) || !row.city || !status.success) return fail("Title, customer, city and stage are required.");
    if (v.profile.role === "project_manager") row.manager_id = v.profile.id;
    const full = { ...row, status: status.data };
    const out = id ? await v.db.from("projects").update(full).eq("id", id).select("id") : await v.db.from("projects").insert(full).select("id");
    return settle(out, "Project saved.", id ? undefined : `/admin/projects/${out.data?.[0]?.id}`);
  });
}
export async function saveMilestone(projectId: string, id: string | null, f: FormData) {
  return run(STAFF, async (v) => {
    const status = z.enum(milestoneStatuses).safeParse(str(f, "status"));
    const title = str(f, "title");
    if (!title || !status.success) return fail("Give the milestone a title and status.");
    const row = { title, description: str(f, "description"), status: status.data, due_date: orNull(f, "due_date"), sort_order: Number(str(f, "sort_order")) || 0, is_published: f.get("is_published") === "on" };
    return settle(id ? await v.db.from("project_milestones").update(row).eq("id", id).select("id") : await v.db.from("project_milestones").insert({ ...row, project_id: projectId }).select("id"), "Milestone saved.");
  });
}
export async function addUpdate(projectId: string, f: FormData) {
  return run(STAFF, async (v) => {
    const title = str(f, "title"), body = str(f, "body");
    if (!title || !body) return fail("Write a title and an update.");
    return settle(await v.db.from("project_updates").insert({ project_id: projectId, title, body, is_published: f.get("is_published") === "on" }).select("id"), "Update saved.");
  });
}
export async function toggleProjectItem(table: "project_updates" | "project_documents", id: string, on: boolean) {
  return run(STAFF, async (v) => table === "project_updates"
    ? settle(await v.db.from("project_updates").update({ is_published: on }).eq("id", id).select("id"), on ? "Published to the customer." : "Hidden from the customer.")
    : table === "project_documents"
      ? settle(await v.db.from("project_documents").update({ is_shared: on }).eq("id", id).select("id"), on ? "Shared with the customer." : "No longer shared.")
      : fail("Unknown item."));
}
export async function deleteMilestone(id: string) {
  return run(STAFF, async (v) => settle(await v.db.from("project_milestones").delete().eq("id", id).select("id"), "Milestone deleted."));
}
export async function addDocument(projectId: string, f: FormData) {
  if (!isId(projectId)) return fail("Unknown project.");
  return run(STAFF, async (v) => {
    const name = str(f, "name");
    if (!name) return fail("Name the document.");
    const up = await uploadDocument(v, `projects/${projectId}`, f.get("file"));
    if ("error" in up) return fail(up.error!);
    const out = settle(await v.db.from("project_documents").insert({ project_id: projectId, name, path: up.path, is_shared: f.get("is_shared") === "on" }).select("id"), "Document added.");
    if (!out.ok) await v.db.storage.from("documents").remove([up.path]);
    return out;
  });
}

// --------------------------------------------------------------- quotations
const itemsSchema = z.array(z.object({ description: z.string().trim().min(1).max(300), qty: z.coerce.number().min(0).max(1e6), rate: z.coerce.number().min(0).max(1e9) })).min(1).max(100);
export async function saveQuotation(id: string | null, f: FormData) {
  return run(STAFF, async (v) => {
    let raw: unknown;
    try { raw = JSON.parse(str(f, "items")); } catch { return fail("The quotation lines could not be read."); }
    const items = itemsSchema.safeParse(raw);
    if (!items.success) return fail("Every line needs a description, a quantity and a rate.");
    const status = str(f, "intent") === "share" ? ("shared" as const) : ("draft" as const);
    const row = { title: str(f, "title"), customer_id: str(f, "customer_id"), project_id: orNull(f, "project_id"), items: items.data, notes: str(f, "notes").slice(0, 5000), valid_until: orNull(f, "valid_until"), status };
    if (!row.title || !isId(row.customer_id)) return fail("Title and customer are required.");
    const out = id ? await v.db.from("quotations").update(row).eq("id", id).select("id") : await v.db.from("quotations").insert(row).select("id");
    return settle(out, status === "shared" ? "Shared with the customer." : "Draft saved.", id ? undefined : `/admin/quotations/${out.data?.[0]?.id}`);
  });
}
export async function attachQuotationFile(id: string, f: FormData) {
  if (!isId(id)) return fail("Unknown quotation.");
  return run(STAFF, async (v) => {
    const up = await uploadDocument(v, `quotations/${id}`, f.get("file"));
    if ("error" in up) return fail(up.error!);
    const out = settle(await v.db.from("quotations").update({ file_path: up.path }).eq("id", id).select("id"), "File attached.");
    if (!out.ok) await v.db.storage.from("documents").remove([up.path]);
    return out;
  });
}

// ------------------------------------------------------------------- people
export async function setRole(id: string, f: FormData) {
  return run(["admin"], async (v) => {
    const role = z.enum(["customer", "designer", "project_manager", "admin"]).safeParse(str(f, "role"));
    if (!role.success) return fail("Choose a role.");
    const { error } = await v.db.rpc("set_user_role", { target: id, new_role: role.data });
    return error ? fail(explain(error)) : { ok: true, message: "Role changed." };
  });
}
