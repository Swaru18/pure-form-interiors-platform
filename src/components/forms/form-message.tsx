import type { Result } from "@/lib/validation";

export function FormMessage({ result }: { result: Result | null }) {
  if (!result) return null;
  return <p role={result.ok ? "status" : "alert"} className={`border-[1.5px] px-4 py-3 ${result.ok ? "border-ok text-ok" : "border-error text-error"}`}>{result.message}</p>;
}
