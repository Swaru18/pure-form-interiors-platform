import { NextResponse } from "next/server";
import { getViewer } from "@/lib/auth";

/** Hands out a one-minute link. Storage policies decide whether this person may have it. */
export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const v = await getViewer();
  if (!v) return new NextResponse("Log in to open this file.", { status: 401 });
  const { path } = await params;
  const { data, error } = await v.db.storage.from("documents").createSignedUrl(path.join("/"), 60, { download: true });
  if (error || !data) return new NextResponse("This file is not available to you.", { status: 404 });
  return NextResponse.redirect(data.signedUrl, { headers: { "Cache-Control": "no-store" } });
}
