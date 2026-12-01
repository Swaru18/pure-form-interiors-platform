import { INTERIORS_PATH, PURE_FORM_PATH, WORDMARK_WIDTH } from "./wordmark";

/** The PF monogram. The bowl of the P is a door swing, the F is the wall it opens against. */
export const MARK_PATHS = ["M4 4h9v56H4z", "M15 4h22a22 22 0 0 1-22 22z", "M41 4h9v56h-9z", "M50 4h12v9H50z", "M50 27h9v9h-9z"];

export function Mark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 66 64" className={className} fill="currentColor" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {MARK_PATHS.map((d) => <path key={d} d={d} />)}
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <svg viewBox={`0 0 ${WORDMARK_WIDTH} 58`} className={className} fill="currentColor" aria-hidden>
      <path d={PURE_FORM_PATH} />
      <path d={INTERIORS_PATH} />
    </svg>
  );
}

/** horizontal: header and footer. compact: mark and PURE FORM only, for tight spaces. */
export function Logo({ variant = "horizontal", className = "" }: { variant?: "horizontal" | "compact"; className?: string }) {
  return (
    <span className={`${/hidden/.test(className) ? "" : "inline-flex"} items-center gap-[0.28em] ${className}`} role="img" aria-label="Pure Form Interiors">
      <Mark className="h-full w-auto" />
      {variant === "horizontal" ? (
        <Wordmark className="h-[92%] w-auto" />
      ) : (
        <svg viewBox={`0 0 ${WORDMARK_WIDTH} 34`} className="h-[56%] w-auto" fill="currentColor" aria-hidden><path d={PURE_FORM_PATH} /></svg>
      )}
    </span>
  );
}
