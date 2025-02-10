import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { SearchMatrimonialProfile } from "@shared/schema";
import MatrimonialSearchForm from "@/components/matrimonial/search-form";
import MatrimonialProfileList from "@/components/matrimonial/profile-list";

export default function Matrimonial() {
  const [searchCriteria, setSearchCriteria] = useState<SearchMatrimonialProfile>({});
  const { t } = useTranslation();

  return (
    <div className="max-w-4xl mx-auto px-4">
      <h1 className="text-3xl font-bold mb-8">{t("matrimonial.title")}</h1>

      <Tabs defaultValue="search" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 mb-4">
          <TabsTrigger value="search">{t("matrimonial.tabs.search")}</TabsTrigger>
          <TabsTrigger value="register">{t("matrimonial.tabs.register")}</TabsTrigger>
        </TabsList>

        <TabsContent value="search" className="space-y-6">
          <MatrimonialSearchForm onSearch={setSearchCriteria} />
          <MatrimonialProfileList searchCriteria={searchCriteria} />
        </TabsContent>

        <TabsContent value="register">
          {/* We'll add RegistrationForm component here */}
          <div>Registration Form Coming Soon</div>
        </TabsContent>
      </Tabs>
    </div>
  );
}