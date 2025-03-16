import { useTranslation } from "react-i18next";
import { Card } from "@/components/ui/card";

export default function ProfilePage() {
  const { t } = useTranslation();

  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-8">{t("profile.title", "Profile")}</h1>
      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4">{t("profile.info.title", "Information")}</h2>
        <p className="text-muted-foreground">
          {t("profile.info.message", "User profiles are currently not available as we've simplified the system to focus on matrimonial search functionality.")}
        </p>
      </Card>
    </div>
  );
}