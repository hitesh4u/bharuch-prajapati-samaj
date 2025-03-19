import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import CareerGuidanceEventList from "@/components/career-guidance/event-list";
import RegistrationForm from "@/components/career-guidance/registration-form";

export default function CareerGuidance() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<string>("upcoming");

  return (
    <div className="max-w-4xl mx-auto px-4">
      <h1 className="text-3xl font-bold mb-8">{t("careerGuidance.title")}</h1>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 mb-4">
          <TabsTrigger value="upcoming">{t("careerGuidance.tabs.upcoming")}</TabsTrigger>
          <TabsTrigger value="register">{t("careerGuidance.tabs.register")}</TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="space-y-6">
          <CareerGuidanceEventList />
        </TabsContent>

        <TabsContent value="register">
          <RegistrationForm />
        </TabsContent>
      </Tabs>
    </div>
  );
}
