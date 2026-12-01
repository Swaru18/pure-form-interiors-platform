"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, type FieldValues, type Path, type Resolver } from "react-hook-form";
import type { z } from "zod";
import type { Result } from "@/lib/validation";

/** React Hook Form over a Zod schema, submitting the raw values to a Server Action that validates again. */
export function useActionForm(schema: z.ZodType, action: (input: unknown) => Promise<Result>, defaults: FieldValues = {}) {
  const [result, setResult] = useState<Result | null>(null);
  const resolver = zodResolver(schema as never, undefined, { raw: true }) as unknown as Resolver<FieldValues>;
  const form = useForm<FieldValues>({ resolver, defaultValues: defaults });
  const submit = form.handleSubmit(async (values) => {
    setResult(null);
    try {
      const r = await action(values);
      if (!r) return;
      setResult(r);
      Object.entries(r.errors ?? {}).forEach(([k, message]) => form.setError(k as Path<FieldValues>, { message }));
    } catch (e) {
      if (String((e as { digest?: string }).digest).startsWith("NEXT_REDIRECT")) throw e;
      setResult({ ok: false, message: "We could not reach the server. Check your connection and try again." });
    }
  });
  const err = (k: string) => form.formState.errors[k]?.message as string | undefined;
  const bind = (k: string) => ({ ...form.register(k), error: err(k) });
  return { ...form, submit, bind, err, result, pending: form.formState.isSubmitting };
}
