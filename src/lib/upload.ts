import "server-only";

const kinds: { mime: string; ext: string; test: (b: Uint8Array) => boolean }[] = [
  { mime: "image/jpeg", ext: "jpg", test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { mime: "image/png", ext: "png", test: (b) => b[0] === 0x89 && ascii(b, 1, 3) === "PNG" },
  { mime: "image/webp", ext: "webp", test: (b) => ascii(b, 0, 4) === "RIFF" && ascii(b, 8, 4) === "WEBP" },
  { mime: "image/avif", ext: "avif", test: (b) => ascii(b, 4, 8) === "ftypavif" },
  { mime: "application/pdf", ext: "pdf", test: (b) => ascii(b, 0, 5) === "%PDF-" },
];
const ascii = (b: Uint8Array, from: number, n: number) => String.fromCharCode(...b.slice(from, from + n));
export const MAX_BYTES = 8 * 1024 * 1024;

/** Identifies the file from its contents, not the name or type the browser claims. */
export async function inspect(file: File, allowed: "image" | "document") {
  if (file.size > MAX_BYTES) return { error: "Files must be 8 MB or smaller." } as const;
  const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const kind = kinds.find((k) => k.test(head));
  if (!kind || (allowed === "image" ? kind.ext === "pdf" : kind.ext === "avif"))
    return { error: allowed === "image" ? "Use a JPEG, PNG, WebP or AVIF image." : "Use a PDF, JPEG, PNG or WebP file." } as const;
  return { mime: kind.mime, name: `${crypto.randomUUID()}.${kind.ext}` } as const;
}
