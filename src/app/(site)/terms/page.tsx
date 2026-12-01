import type { Metadata } from "next";
import { Legal } from "@/components/layout/legal";

export const metadata: Metadata = { title: "Terms" };
export default function Terms() {
  return <Legal title="Terms." sections={[
    ["Using this site", "Information here is for general guidance about our services. Sending an enquiry or a consultation request does not create a contract."],
    ["Estimates and quotations", "Any range shown on this site is indicative. Only an itemised quotation shared with you in your account is an offer, and it applies until the date shown on it."],
    ["Inspiration images", "Images labelled as design inspiration are licensed photographs. They do not show work completed by Pure Form Interiors."],
    ["Accounts", "Keep your password private and tell us if you think someone else has used your account."],
  ]} />;
}
