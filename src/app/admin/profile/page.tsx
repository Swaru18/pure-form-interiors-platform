import { ProfileForm } from "@/components/account/profile-form";
import { PageHead } from "@/components/admin/kit";
import { requireRole, STAFF } from "@/lib/auth";

export default async function Profile() {
  const { profile } = await requireRole(...STAFF);
  return <><PageHead title="Profile" /><ProfileForm p={profile} /></>;
}
