import type { Metadata } from "next";
import { AuthForm } from "@/components/forms/auth-form";
import { AuthShell } from "@/components/layout/auth-shell";

export const metadata: Metadata = { title: "Create an account", robots: { index: false } };
export default function Page() { return <AuthShell title="Create your account."><AuthForm kind="signup" /></AuthShell>; }
