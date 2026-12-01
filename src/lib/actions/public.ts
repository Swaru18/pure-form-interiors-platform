"use server";

import type { z } from "zod";
import { NOT_CONNECTED } from "@/lib/supabase/env";
import { userClient } from "@/lib/supabase/server";
import { consultationSchema, enquirySchema, fieldErrors, type Result } from "@/lib/validation";

const explain = (m: string) =>
  m.includes("rate_limited") ? "You have sent several requests in the last hour. Please try again later."
  : m.includes("invalid_date") ? "Choose a date between tomorrow and 90 days from now."
  : "We could not save your request. Please try again.";

async function submit<S extends z.ZodObject>(schema: S, table: "enquiries" | "consultation_requests", input: unknown, done: string): Promise<Result> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Check the highlighted fields.", errors: fieldErrors(parsed.error) };
  const row = { ...parsed.data } as Record<string, unknown>;
  delete row.website;
  const db = await userClient();
  if (!db) return { ok: false, message: NOT_CONNECTED };
  const { error } = await db.from(table).insert(row as never);
  if (error) {
    console.error(`${table} insert failed:`, error.code, error.message);
    return { ok: false, message: explain(error.message) };
  }
  return { ok: true, message: done };
}

export async function sendEnquiry(input: unknown): Promise<Result> {
  return submit(enquirySchema, "enquiries", input, "Your enquiry is recorded. Our team will review it and contact you.");
}
export async function requestConsultation(input: unknown): Promise<Result> {
  return submit(consultationSchema, "consultation_requests", input, "Your request is recorded and pending. We will confirm the time with you.");
}
