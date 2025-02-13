import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import type { SearchMatrimonialProfile } from "@shared/schema";
import MatrimonialSearchForm from "@/components/matrimonial/search-form";
import MatrimonialProfileList from "@/components/matrimonial/profile-list";
import RegistrationForm from "@/components/matrimonial/registration-form";
import { ProtectedRoute } from "@/components/auth/protected-route";

export default function Matrimonial() {
  const [searchCriteria, setSearchCriteria] = useState<SearchMatrimonialProfile>({});
  const { t } = useTranslation();
  const [location] = useLocation();
  const [activeTab, setActiveTab] = useState<string>("search");

  useEffect(() => {
    // Check URL parameters when component mounts
    const params = new URLSearchParams(location.split('?')[1]);
    if (params.get('register') === 'true') {
      setActiveTab("register");
    }
  }, [location]);

  return (
    <div className="max-w-4xl mx-auto px-4">
      <h1 className="text-3xl font-bold mb-8">{t("matrimonial.title")}</h1>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 mb-4">
          <TabsTrigger value="search">{t("matrimonial.tabs.search")}</TabsTrigger>
          <TabsTrigger value="register">{t("matrimonial.tabs.register")}</TabsTrigger>
        </TabsList>

        <TabsContent value="search" className="space-y-6">
          {/* Allow public access to search */}
          <MatrimonialSearchForm onSearch={setSearchCriteria} />
          <MatrimonialProfileList searchCriteria={searchCriteria} />
        </TabsContent>

        <TabsContent value="register">
          {/* Protect registration form */}
          <ProtectedRoute>
            <RegistrationForm />
          </ProtectedRoute>
        </TabsContent>
      </Tabs>
    </div>
  );
}