import type { Role } from "@/lib/auth";

export type FieldDef = { name: string; label: string; type: "text" | "textarea" | "number" | "select" | "checkbox" | "lines" | "image"; options?: [string, string][]; optional?: boolean; hint?: string };
export type Resource = { table: "services" | "portfolio_projects" | "testimonials" | "faqs" | "pricing_configurations"; title: string; singular: string; roles: Role[]; label: string; detail: string; flag: string; fields: FieldDef[] };

const t = (name: string, label: string, extra: Partial<FieldDef> = {}): FieldDef => ({ name, label, type: "text", ...extra });
const order = t("sort_order", "Order", { type: "number", hint: "Lower numbers come first" });
const published = t("is_published", "Published on the website", { type: "checkbox" });
const slug = t("slug", "Web address", { hint: "Lowercase letters, numbers and hyphens" });
const spaces: [string, string][] = [["residential", "Residential"], ["commercial", "Commercial"], ["renovation", "Renovation"]];

export const resources: Record<string, Resource> = {
  portfolio: {
    table: "portfolio_projects", title: "Portfolio", singular: "portfolio project", roles: ["admin", "designer"], label: "title", detail: "kind", flag: "is_published",
    fields: [
      t("title", "Title"), slug,
      t("kind", "Kind", { type: "select", options: [["completed", "Completed client project"], ["inspiration", "Design inspiration"]] }),
      t("category", "Category", { type: "select", options: spaces }),
      t("property_type", "Property type"), t("style", "Style"),
      t("city", "City", { optional: true }), t("area_sqft", "Area in sq ft", { type: "number", optional: true }),
      t("summary", "Summary", { type: "textarea" }), t("body", "Story", { type: "textarea", optional: true }),
      t("cover_url", "Cover image", { type: "image" }), order,
      t("client_approved", "Client has approved publication", { type: "checkbox", hint: "Required before a completed project can be published" }),
      t("is_featured", "Feature on the homepage", { type: "checkbox" }), published,
    ],
  },
  services: {
    table: "services", title: "Services", singular: "service", roles: ["admin"], label: "title", detail: "category", flag: "is_published",
    fields: [t("title", "Title"), slug, t("category", "For", { type: "select", options: [["residential", "Homes"], ["commercial", "Business"]] }), t("summary", "Summary", { type: "textarea" }), t("body", "Description", { type: "textarea", optional: true }), t("inclusions", "What is included", { type: "lines", hint: "One per line", optional: true }), t("image_url", "Image", { type: "image" }), order, published],
  },
  testimonials: {
    table: "testimonials", title: "Testimonials", singular: "testimonial", roles: ["admin"], label: "author_name", detail: "context", flag: "is_published",
    fields: [t("author_name", "Client name"), t("context", "Project or place", { optional: true }), t("quote", "Their words", { type: "textarea" }), order, t("is_approved", "Client approved these words for publication", { type: "checkbox" }), published],
  },
  faqs: {
    table: "faqs", title: "Questions", singular: "question", roles: ["admin"], label: "question", detail: "topic", flag: "is_published",
    fields: [t("question", "Question"), t("answer", "Answer", { type: "textarea" }), t("topic", "Topic"), order, published],
  },
  pricing: {
    table: "pricing_configurations", title: "Estimate rates", singular: "rate", roles: ["admin"], label: "finish", detail: "category", flag: "is_published",
    fields: [t("category", "Category", { type: "select", options: spaces }), t("finish", "Finish level"), t("description", "Description", { optional: true }), t("rate_min", "From, ₹ per sq ft", { type: "number" }), t("rate_max", "To, ₹ per sq ft", { type: "number" }), order, published],
  },
};
export const settingsFields: FieldDef[] = [
  t("statement", "Brand statement"), t("phone", "Phone", { optional: true }), t("email", "Email", { optional: true }),
  t("address", "Address", { optional: true }), t("hours", "Hours", { optional: true }),
  t("instagram_url", "Instagram link", { optional: true }), t("linkedin_url", "LinkedIn link", { optional: true }), t("facebook_url", "Facebook link", { optional: true }),
];
export const enquiryStatuses = ["new", "contacted", "qualified", "proposal", "won", "lost"] as const;
export const consultationStatuses = ["pending", "confirmed", "completed", "cancelled"] as const;
export const projectStatuses = ["planning", "design", "approval", "execution", "handover", "completed", "on_hold"] as const;
export const milestoneStatuses = ["upcoming", "in_progress", "done"] as const;
