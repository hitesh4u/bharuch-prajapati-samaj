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
    console.log("URL location changed:", location);
    const params = new URLSearchParams(location.split('?')[1] || '');
    
    // Check for register and edit parameters
    const isRegister = params.get('register') === 'true';
    const editProfileId = params.get('edit');
    
    console.log("URL params:", { isRegister, editProfileId });
    
    // Set active tab to register if either:
    // - register=true is in the URL
    // - edit parameter is present (editing is done in register tab)
    // - user only has access to register tab
    if (isRegister || editProfileId || registerOnly) {
      console.log("Setting active tab to register");
      setActiveTab("register");
    }
  }, [location, registerOnly]);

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
          <TabsTrigger 
            value="register"
            className="flex gap-1.5 items-center justify-center relative overflow-hidden transition-all duration-300 hover:shadow-md data-[state=active]:bg-gradient-to-br data-[state=active]:from-indigo-500 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-lg"
            onClick={() => {
              // If user is a matrimonial user, we need to get their profile ID for direct editing
              if (isMatrimonialUser()) {
                // Get the first profile from the query cache if available
                const queryCache = queryClient.getQueryCache();
                const userProfilesQuery = queryCache.find({
                  queryKey: ['/api/matrimonial/profiles/user']
                });
                
                if (userProfilesQuery?.state.data) {
                  const profiles = userProfilesQuery.state.data as any[];
                  if (profiles && profiles.length > 0) {
                    const profileId = profiles[0].id;
                    console.log("Loading edit form directly from tab click with profile ID:", profileId);
                    
                    // Store current URL parameters
                    const currentParams = new URLSearchParams(location.split('?')[1] || '');
                    
                    // Update or add the necessary parameters
                    currentParams.set('register', 'true');
                    currentParams.set('edit', profileId.toString());
                    
                    // Navigate with the updated parameters
                    const newLocation = `/matrimonial?${currentParams.toString()}`;
                    window.history.pushState({}, '', newLocation);
                    
                    // Force the tab selection update
                    setActiveTab("register");
                  }
                }
              }
            }}
          >
            <UserPlus className="h-4 w-4 transition-transform duration-300 group-hover:scale-110 mr-1.5" />
            {t(isMatrimonialUser() ? "matrimonial.tabs.editProfile" : "matrimonial.tabs.register")}
          </TabsTrigger>
        </TabsList>

        {hasSearchAccess && (
          <TabsContent value="search" className="space-y-6">
            <MatrimonialSearchForm onSearch={handleSearch} />
            <MatrimonialProfileList searchCriteria={searchCriteria} />
          </TabsContent>
        )}

        <TabsContent value="register">
          {(() => {
            // Extract parameters from URL
            const params = new URLSearchParams(location.split('?')[1] || '');
            const editProfileId = params.get('edit');
            const isEditMode = editProfileId !== null;
            
            // Log current state for debugging
            console.log("Register tab rendering. isEditMode:", isEditMode, "editProfileId:", editProfileId, "isMatrimonialUser:", isMatrimonialUser());
            
            // Store URL parameters in an object for easier access
            const urlParams = {
              isRegister: params.get('register') === 'true',
              editProfileId: editProfileId
            };
            
            // Log URL parameters
            console.log("URL location changed:", location);
            console.log("URL params:", urlParams);
            
            // Force re-render when edit parameter is present by using a key
            if (isEditMode && editProfileId) {
              // If we have a valid edit profile ID, show the tabbed edit form directly
              // Using timestamp to force refresh of component
              return <TabbedEditForm 
                key={`edit-${editProfileId}-${Date.now()}`} 
                profileId={editProfileId} 
              />;
            } else if (isMatrimonialUser()) {
              // If user is a matrimonial user and not in edit mode, show their profile cards
              return <UserProfileCards />;
            } else {
              // Otherwise show the regular registration form
              return <RegistrationForm />;
            }
          })()}
        </TabsContent>
      </Tabs>
    </div>
  );
}