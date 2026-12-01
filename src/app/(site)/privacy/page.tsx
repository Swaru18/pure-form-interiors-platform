import type { Metadata } from "next";
import { Legal } from "@/components/layout/legal";

export const metadata: Metadata = { title: "Privacy" };
export default function Privacy() {
  return <Legal title="Privacy." sections={[
    ["What we collect", "The details you type into our enquiry, estimate, consultation and account forms: your name, contact details, city, and information about your space. If you open an account we also store your sign-in email and a securely hashed password."],
    ["Why we collect it", "To reply to you, arrange consultations, prepare quotations and share progress on your project."],
    ["Who can see it", "Members of our team whose role requires it, and you. Customer documents are kept in private storage and are opened with short-lived links."],
    ["Cookies", "We use cookies that keep you signed in, and browser storage that remembers your light or dark theme. We do not use advertising cookies."],
    ["Your choices", "You can correct your profile at any time in your account. To ask for a copy of your data or its deletion, contact us through the contact page."],
  ]} />;
}
