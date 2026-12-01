import { z } from "zod";

const text = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters`);
const optional = (max: number) => text(max).optional().transform((v) => v || null);
const name = text(120).min(2, "Enter your name");
const email = z.string().trim().toLowerCase().max(254).pipe(z.email("Enter a valid email address"));
const phone = z.string().trim().regex(/^\+?[0-9 ]{10,16}$/, "Enter a valid phone number");
const area = z.string().trim().optional().transform((v) => (v ? Number(v) : null))
  .refine((v) => v === null || (Number.isInteger(v) && v >= 50 && v <= 500000), "Enter an area between 50 and 5,00,000 sq ft");
const needed = (max: number, msg: string) => text(max).min(1, msg);
/** Hidden from people; bots fill it in. */
const website = z.string().max(0).optional();

export const enquirySchema = z.object({
  name, email, phone, city: needed(60, "Choose a city"), service: needed(80, "Choose a service"),
  property_type: optional(60), area_sqft: area, budget_range: optional(60), message: optional(3000),
  source: z.enum(["contact", "service", "project", "estimate"]), website,
});
export const consultationSchema = z.object({
  name, email, phone, city: needed(60, "Choose a city"), project_type: needed(80, "Choose a project type"),
  property_type: optional(60), area_sqft: area, mode: z.enum(["video_call", "phone_call", "site_visit"], "Choose how to meet"),
  preferred_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date"),
  preferred_slot: z.enum(["10:00", "12:00", "14:00", "16:00", "18:00"], "Choose a time"), message: optional(3000), website,
});
const password = z.string().min(10, "Use at least 10 characters").max(72, "Use 72 characters or fewer");
export const loginSchema = z.object({ email, password: z.string().min(1, "Enter your password") });
export const signupSchema = z.object({ full_name: name, email, password });
export const forgotSchema = z.object({ email });
export const resetSchema = z.object({ password });
export const profileSchema = z.object({ full_name: name, phone: phone.or(z.literal("").transform(() => null)), city: optional(60), property_type: optional(60) });
export type Result = { ok: boolean; message: string; errors?: Record<string, string> };
export const fieldErrors = (e: z.ZodError) => Object.fromEntries(e.issues.map((i) => [i.path.join("."), i.message]));
