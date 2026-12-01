import { ImageResponse } from "next/og";
import { MARK_PATHS } from "@/components/brand/logo";
import { INTERIORS_PATH, PURE_FORM_PATH, WORDMARK_WIDTH } from "@/components/brand/wordmark";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Pure Form Interiors";

export default function Image() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 48, background: "#702731" }}>
      <svg width="206" height="200" viewBox="0 0 66 64" fill="#f1e9df">{MARK_PATHS.map((d) => <path key={d} d={d} />)}</svg>
      <svg width="760" height={(760 * 58) / WORDMARK_WIDTH} viewBox={`0 0 ${WORDMARK_WIDTH} 58`} fill="#f1e9df"><path d={PURE_FORM_PATH} /><path d={INTERIORS_PATH} /></svg>
    </div>, size);
}
