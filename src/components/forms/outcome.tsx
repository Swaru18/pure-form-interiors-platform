"use client";

import { Check } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import { ButtonLink } from "@/components/ui/button";

export function Outcome({ title, message }: { title: string; message: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.focus(); ref.current?.scrollIntoView({ block: "center" }); }, []);
  return (
    <motion.div ref={ref} tabIndex={-1} role="status" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-oxblood p-8 text-cream outline-none sm:p-12">
      <span className="grid size-14 place-items-center rounded-full bg-cream text-deep"><Check aria-hidden className="size-7" /></span>
      <h2 className="t-section mt-6">{title}</h2>
      <p className="t-sub mt-4 max-w-lg">{message}</p>
      <p className="mt-4 max-w-lg text-cream/85">Create an account with the same email address to follow it. Once your address is verified, this request appears there.</p>
      <ButtonLink href="/account" tone="light" className="mt-8">Go to your account</ButtonLink>
    </motion.div>
  );
}
