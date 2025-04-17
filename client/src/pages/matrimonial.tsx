import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { Alert, AlertDescription } from "@/components/ui/alert"; 
import type { SearchMatrimonialProfile } from "@shared/schema";
import MatrimonialSearchForm from "@/components/matrimonial/search-form";
import MatrimonialProfileList from "@/components/matrimonial/profile-list";
import RegistrationForm from "@/components/matrimonial/registration-form";
import UserProfileCards from "@/components/matrimonial/user-profile-cards";
import TabbedEditForm from "@/components/matrimonial/tabbed-edit-form";
import { useAuth } from "@/hooks/use-auth";
import { Search, UserPlus } from "lucide-react";
import { queryClient } from "@/lib/queryClient";

export default function Matrimonial() {
  const [searchCriteria, setSearchCriteria] = useState<SearchMatrimonialProfile>({});
  const { t } = useTranslation();
  const [location] = useLocation();
  const [activeTab, setActiveTab] = useState<string>("search");
  const { isMatrimonialUser, isAdmin, isRegularUser } = useAuth();

  // User with just "user" role can only access the registration tab
  // Admin and Matrimonial users can access both search and register tabs
  const hasSearchAccess = isMatrimonialUser() || isAdmin();
  const registerOnly = isRegularUser() && !isMatrimonialUser() && !isAdmin();

  useEffect(() => {
    // If user only has access to register tab, set it active automatically
    if (registerOnly) {
      setActiveTab("register");
    }
  }, [registerOnly]);

  const handleSearch = (criteria: SearchMatrimonialProfile) => {
    setSearchCriteria(criteria);
  };

  return (
    <div className="max-w-4xl mx-auto px-4">
      <h1 className="text-3xl font-bold mb-8">{t("matrimonial.title")}</h1>

      {registerOnly && (
        <Alert className="mb-6">
          <AlertDescription>
            {t("matrimonial.accessNotice")}
          </AlertDescription>
        </Alert>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className={`grid w-full ${hasSearchAccess ? 'grid-cols-2' : 'grid-cols-1'} mb-4 p-1 bg-gradient-to-r from-blue-50 via-purple-50 to-pink-50 rounded-lg shadow-sm`}>
          {hasSearchAccess && (
            <TabsTrigger 
              value="search"
              className="flex gap-1.5 items-center justify-center relative overflow-hidden transition-all duration-300 hover:shadow-md data-[state=active]:bg-gradient-to-br data-[state=active]:from-blue-500 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg"
            >
              <Search className="h-4 w-4 transition-transform duration-300 group-hover:scale-110 mr-1.5" />
              {t("matrimonial.tabs.search")}
            </TabsTrigger>
          )}
          {/* Only show register tab for non-matrimonial users */}
          {!isMatrimonialUser() && (
            <TabsTrigger 
              value="register"
              className="flex gap-1.5 items-center justify-center relative overflow-hidden transition-all duration-300 hover:shadow-md data-[state=active]:bg-gradient-to-br data-[state=active]:from-indigo-500 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-lg"
            >
              <UserPlus className="h-4 w-4 transition-transform duration-300 group-hover:scale-110 mr-1.5" />
              {t("matrimonial.tabs.register")}
            </TabsTrigger>
          )}
        </TabsList>

        {hasSearchAccess && (
          <TabsContent value="search" className="space-y-6">
            <MatrimonialSearchForm onSearch={handleSearch} />
            <MatrimonialProfileList searchCriteria={searchCriteria} />
          </TabsContent>
        )}

        <TabsContent value="register">
          {isMatrimonialUser() ? (
            // If user is a matrimonial user, show their profile cards
            // The UserProfileCards component now handles editing via modals
            <UserProfileCards />
          ) : (
            // Otherwise show the regular registration form
            <RegistrationForm />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}