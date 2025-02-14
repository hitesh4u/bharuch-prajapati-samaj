import { useTranslation } from "react-i18next";
import AllProfiles from "@/components/matrimonial/admin/all-profiles";
import ProfileLimitSettings from "@/components/matrimonial/admin/profile-limit-settings";

export default function AdminMatrimonial() {
  const { t } = useTranslation();

  return (
    <div className="max-w-4xl mx-auto px-4">
      <h1 className="text-3xl font-bold mb-8">Matrimonial Profiles Management</h1>

      <div className="mb-8">
        <ProfileLimitSettings />
      </div>

      <AllProfiles />
    </div>
  );
}