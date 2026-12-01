import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/forms/auth-form";
import { AuthShell } from "@/components/layout/auth-shell";
import { getViewer } from "@/lib/auth";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false } };
export default async function Page() {
  if (!(await getViewer())) redirect("/login?error=link");
  return <AuthShell title="Choose a new password."><AuthForm kind="reset" /></AuthShell>;
}
