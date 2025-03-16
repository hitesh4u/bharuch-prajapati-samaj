import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import SearchForm from "@/components/donors/search-form";
import DonorList from "@/components/donors/donor-list";
import RegistrationForm from "@/components/donors/registration-form";
import { useState } from "react";
import type { SearchDonor } from "@shared/schema";
import { useTranslation } from "react-i18next";

export default function Donors() {
  const [searchCriteria, setSearchCriteria] = useState<SearchDonor>({});
  const { t } = useTranslation();

  return (
    <div className="max-w-4xl mx-auto px-4">
      <h1 className="text-3xl font-bold mb-8">{t("donors.title")}</h1>

      <Tabs defaultValue="search" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 mb-4">
          <TabsTrigger value="search">{t("donors.tabs.search")}</TabsTrigger>
          <TabsTrigger value="register">{t("donors.tabs.register")}</TabsTrigger>
        </TabsList>

        <TabsContent value="search" className="space-y-6">
          <SearchForm onSearch={setSearchCriteria} />
          <DonorList searchCriteria={searchCriteria} />
        </TabsContent>

        <TabsContent value="register">
          <RegistrationForm />
        </TabsContent>
      </Tabs>
    </div>
  );
}