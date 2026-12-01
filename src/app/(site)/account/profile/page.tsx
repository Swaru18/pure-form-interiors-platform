import { ProfileForm } from "@/components/account/profile-form";
import { PageHead } from "@/components/admin/kit";
import { requireUser } from "@/lib/auth";

export default async function Profile() {
  const { profile } = await requireUser();
  return <><PageHead title="Profile" /><ProfileForm p={profile} /></>;
}
