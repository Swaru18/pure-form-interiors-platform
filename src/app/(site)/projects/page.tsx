import type { Metadata } from "next";
import { Explorer } from "@/components/portfolio/explorer";
import { getPortfolio } from "@/lib/data";

export const metadata: Metadata = { title: "Projects", description: "Interior projects and design inspiration from Pure Form Interiors." };

export default async function Projects() {
  const all = await getPortfolio();
  const done = all.filter((p) => p.kind === "completed");
  return (
    <div className="wrap pb-24 pt-14 lg:pt-20">
      <h1 className="t-page max-w-5xl">{done.length ? "Projects." : "Rooms worth studying."}</h1>
      <p className="t-sub mb-12 mt-6 max-w-2xl text-muted">{done.length
        ? "Completed work, published with each client’s approval, alongside design inspiration studies that are labelled as such."
        : "Everything here is design inspiration, illustrated with licensed photography. None of it is completed client work. Client projects join this page once their owners approve."}</p>
      <Explorer projects={[...done, ...all.filter((p) => p.kind !== "completed")].map(({ slug, title, kind, category, property_type, style, city, cover_url, images }) => ({ slug, title, kind, category, property_type, style, city, cover_url, images }))} />
    </div>
  );
}
