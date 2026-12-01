"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <div><h1 className="t-section">This screen did not load.</h1><p className="my-5 text-muted">Nothing was changed. Try again in a moment.</p><Button onClick={reset}>Try again</Button></div>;
}
