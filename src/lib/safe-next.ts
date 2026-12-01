/** Same-site paths only. Resolved against a dummy origin so "//host" and "/\host" cannot escape. */
export function safeNext(next: string | null | undefined, fallback: string) {
  if (!next?.startsWith("/")) return fallback;
  try {
    const url = new URL(next, "http://internal.invalid");
    return url.origin === "http://internal.invalid" ? url.pathname + url.search : fallback;
  } catch {
    return fallback;
  }
}
