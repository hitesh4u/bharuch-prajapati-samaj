import NotebookRegistrationForm from "@/components/notebook/registration-form";
import { useTranslation } from "react-i18next";

export default function NotebookRegistrationPage() {
  const { t } = useTranslation(["common"]);
  
  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold mb-2">{t("notebook.title")}</h1>
          <p className="text-muted-foreground">
            {t("notebook.subtitle")}
          </p>
        </div>
        
        <NotebookRegistrationForm />
        
        <div className="mt-8 text-center text-muted-foreground text-sm">
          <p>For any assistance, please contact the admin team.</p>
        </div>
      </div>
    </div>
  );
}