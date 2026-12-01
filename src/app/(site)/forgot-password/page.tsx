import type { Metadata } from "next";
import { AuthForm } from "@/components/forms/auth-form";
import { AuthShell } from "@/components/layout/auth-shell";

export const metadata: Metadata = { title: "Forgot password", robots: { index: false } };
export default function Page() { return <AuthShell title="Reset your password."><AuthForm kind="forgot" /></AuthShell>; }
