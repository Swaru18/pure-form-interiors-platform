"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { forgotPassword, login, resetPassword, signup } from "@/lib/actions/auth";
import { forgotSchema, loginSchema, resetSchema, signupSchema } from "@/lib/validation";
import { Input } from "./field";
import { FormMessage } from "./form-message";
import { useActionForm } from "./use-action-form";

const config = {
  login: { schema: loginSchema, action: login, cta: "Log in" },
  signup: { schema: signupSchema, action: signup, cta: "Create account" },
  forgot: { schema: forgotSchema, action: forgotPassword, cta: "Send reset link" },
  reset: { schema: resetSchema, action: resetPassword, cta: "Save password" },
};

export function AuthForm({ kind, next, notice }: { kind: keyof typeof config; next?: string; notice?: string }) {
  const c = config[kind];
  const f = useActionForm(c.schema, (v) => (kind === "login" ? login(v, next) : c.action(v)));
  if (f.result?.ok) return <FormMessage result={f.result} />;
  return (
    <form onSubmit={f.submit} noValidate className="space-y-6">
      {notice && !f.result && <FormMessage result={{ ok: false, message: notice }} />}
      {kind === "signup" && <Input label="Name" autoComplete="name" {...f.bind("full_name")} />}
      {kind !== "reset" && <Input label="Email" type="email" autoComplete="email" {...f.bind("email")} />}
      {kind !== "forgot" && <Input label={kind === "reset" ? "New password" : "Password"} type="password" autoComplete={kind === "login" ? "current-password" : "new-password"} hint={kind === "login" ? undefined : "At least 10 characters"} {...f.bind("password")} />}
      <FormMessage result={f.result} />
      <Button type="submit" pending={f.pending} className="w-full">{c.cta}</Button>
      {kind === "login" && <p className="flex flex-wrap justify-between gap-3"><Link className="link" href="/signup">Create an account</Link><Link className="link" href="/forgot-password">Forgot password</Link></p>}
      {kind !== "login" && <p><Link className="link" href="/login">Back to log in</Link></p>}
    </form>
  );
}
