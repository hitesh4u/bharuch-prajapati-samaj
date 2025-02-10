import { useTranslation } from "react-i18next";
import PendingProfiles from "@/components/matrimonial/admin/pending-profiles";

export default function AdminMatrimonial() {
  const { t } = useTranslation();

  return (
    <div className="max-w-4xl mx-auto px-4">
      <h1 className="text-3xl font-bold mb-8">Pending Matrimonial Profiles</h1>
      <PendingProfiles />
    </div>
  );
}
