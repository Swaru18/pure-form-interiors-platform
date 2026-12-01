import Image from "next/image";
import type { ReactNode } from "react";

export function AuthShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="grid lg:min-h-[44rem] lg:grid-cols-[1.2fr_1fr]">
      <div className="relative hidden bg-deep lg:block"><Image src="/images/auth-facade.jpg" alt="" fill priority sizes="55vw" className="object-cover" /></div>
      <div className="flex flex-col justify-center px-[clamp(1.25rem,5vw,6rem)] py-16"><div className="w-full max-w-md"><h1 className="t-section mb-9">{title}</h1>{children}</div></div>
    </div>
  );
}
