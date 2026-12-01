"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="wrap section">
      <h1 className="t-page max-w-4xl">This page did not load.</h1>
      <p className="t-sub mt-6 max-w-xl text-muted">Something failed on our side. Try again, and if it keeps happening come back a little later.</p>
      <Button className="mt-8" onClick={reset}>Try again</Button>
    </div>
  );
}
