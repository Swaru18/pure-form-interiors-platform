import { PageHead } from "@/components/admin/kit";
import { ProjectForm } from "@/components/admin/project-form";

export default async function NewProject({ searchParams }: { searchParams: Promise<{ customer?: string; city?: string }> }) {
  const { customer, city } = await searchParams;
  return <><PageHead title="New project" /><ProjectForm p={{ customer_id: customer, city }} /></>;
}
