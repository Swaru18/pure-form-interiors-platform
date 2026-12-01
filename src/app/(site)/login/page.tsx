import type { Metadata } from "next";
import { AuthForm } from "@/components/forms/auth-form";
import { AuthShell } from "@/components/layout/auth-shell";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };
export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  return <AuthShell title="Come in."><AuthForm kind="login" next={typeof next === "string" ? next : undefined} notice={error ? "That link has expired or was already used. Log in, or request a new one." : undefined} /></AuthShell>;
}
