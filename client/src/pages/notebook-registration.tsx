import NotebookRegistrationForm from "@/components/notebook/registration-form";
import AdvertisementBanner from "@/components/notebook/advertisement-banner";
import { useTranslation } from "react-i18next";

export default function NotebookRegistrationPage() {
  const { t } = useTranslation(["common"]);
  
  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Advertisement Banner */}
        <AdvertisementBanner />
        
        <NotebookRegistrationForm />
        
        <div className="mt-8 text-center text-muted-foreground text-sm">
          <p>For any assistance, please contact the admin team.</p>
        </div>
      </div>
    </div>
  );
}