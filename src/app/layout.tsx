import type { Metadata, Viewport } from "next";
import { Archivo, DM_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { Providers } from "@/components/layout/providers";
import { siteUrl } from "@/lib/supabase/env";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo", display: "swap" });
const dm = DM_Sans({ subsets: ["latin"], variable: "--font-dm", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: "Pure Form Interiors | Interior design in Maharashtra", template: "%s | Pure Form Interiors" },
  description: "Residential and commercial interior design in Pune, Mumbai, Thane, Navi Mumbai, Nashik and Nagpur.",
  openGraph: { type: "website", siteName: "Pure Form Interiors", locale: "en_IN" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#702731" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={`${archivo.variable} ${dm.variable}`} suppressHydrationWarning data-scroll-behavior="smooth">
      <body><Providers>{children}</Providers></body>
    </html>
  );
}
