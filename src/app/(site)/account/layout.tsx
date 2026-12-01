import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Mark } from "@/components/brand/logo";
import { SideNav } from "@/components/layout/side-nav";
import { signOut } from "@/lib/actions/auth";
import { requireUser, STAFF } from "@/lib/auth";

export const metadata: Metadata = { title: "Your account", robots: { index: false } };

export default async function AccountLayout({ children }: { children: ReactNode }) {
  const { db, profile } = await requireUser();
  const { data } = await db.from("notifications").select("id").eq("user_id", profile.id).is("read_at", null).limit(50);
  const unread = data?.length ?? 0;
  return (
    <>
      <div className="relative overflow-hidden bg-oxblood text-cream no-print">
        <Mark className="absolute -bottom-10 right-6 h-64 w-auto text-deep" />
        <div className="wrap relative py-10 lg:py-14"><p className="font-display text-[clamp(2rem,4.5vw,4rem)] font-black leading-none tracking-tight">{profile.full_name ?? "Your account"}</p></div>
      </div>
      <div className="wrap grid gap-10 py-10 lg:grid-cols-[14rem_1fr] lg:gap-16 lg:py-16">
        <div className="min-w-0 lg:sticky lg:top-24 lg:self-start no-print">
          <SideNav label="Account" items={[["/account", "Overview"], ["/account/projects", "My projects"], ["/account/quotations", "Quotations"], ["/account/consultations", "Consultations"], ["/account/enquiries", "Enquiries"], ["/account/notifications", unread ? `Notifications (${unread})` : "Notifications"], ["/account/profile", "Profile"]]} />
          <div className="mt-4 flex gap-5 lg:block lg:space-y-2 lg:px-4">
            {STAFF.includes(profile.role) && <Link href="/admin" className="link inline-block">Studio admin</Link>}
            <form action={signOut}><button className="link">Log out</button></form>
          </div>
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </>
  );
}
