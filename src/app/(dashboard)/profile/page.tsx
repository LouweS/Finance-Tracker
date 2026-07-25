import { Header } from "@/components/layout/header";
import { ProfileSettings } from "@/features/profile/profile-settings";

export const dynamic = "force-dynamic";

export default function ProfilePage() {
  return (
    <div>
      <Header title="Profile Settings" description="Manage your account preferences" />
      <div className="p-4 sm:p-6 lg:p-8">
        <ProfileSettings />
      </div>
    </div>
  );
}
