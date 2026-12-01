"use client";

export function PrintButton() {
  return <button type="button" onClick={() => window.print()} className="link font-semibold">Print or save as PDF</button>;
}
