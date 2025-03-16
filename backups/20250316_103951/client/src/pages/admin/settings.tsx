import { useAuth } from "@/hooks/use-auth";
import ProfileLimitSettings from "@/components/matrimonial/admin/profile-limit-settings";
import MatrimonialVisibilitySettings from "@/components/matrimonial/admin/matrimonial-visibility-settings";

export default function AdminSettings() {
  const { user } = useAuth();

  console.log("AdminSettings component rendered", { user }); // Debug log

  return (
    <div className="container py-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">System Settings</h1>
          <p className="text-muted-foreground mt-1">
            Manage system-wide settings and configurations
          </p>
        </div>

        <div className="space-y-6">
          <ProfileLimitSettings />
          <MatrimonialVisibilitySettings />
        </div>
      </div>
    </div>
  );
}