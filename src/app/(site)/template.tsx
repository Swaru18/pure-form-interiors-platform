"use client";

import { useEffect, useState, type ReactNode } from "react";

let firstLoad = true;

/** Curtain on client navigations only, so it never delays the first paint. */
export default function Template({ children }: { children: ReactNode }) {
  const [show] = useState(!firstLoad);
  useEffect(() => { firstLoad = false; }, []);
  return <>{show && <div className="curtain" aria-hidden />}{children}</>;
}
