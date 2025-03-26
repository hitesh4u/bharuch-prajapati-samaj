import { useState } from "react";
import { Helmet } from "react-helmet";
import { useTranslation } from "react-i18next";
import { SearchMember } from "@shared/schema";
import SearchForm from "@/components/members/search-form";
import MemberList from "@/components/members/member-list";
import RegistrationForm from "@/components/members/registration-form";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Search, UserPlus, Users, Filter, ScrollText, ChevronRight, MapPin, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import BharuchDistrictMap from "@/components/members/bharuch-map";

export default function Members() {
  const { t } = useTranslation();
  const [searchCriteria, setSearchCriteria] = useState<SearchMember>({});
  const [activeTab, setActiveTab] = useState<"search" | "register">("search");
  const [showResults, setShowResults] = useState(false);

  const handleSearch = (criteria: SearchMember) => {
    setSearchCriteria(criteria);
    setShowResults(true);
  };

  return (
    <>
      <Helmet>
        <title>{t("members.title")} | Prajapati Samaj</title>
      </Helmet>

      {/* Decorative Background Elements */}
      <div className="absolute top-0 right-0 w-1/3 h-[350px] bg-gradient-to-bl from-orange-100 to-transparent -z-10 opacity-40"></div>
      <div className="absolute top-40 left-0 w-1/4 h-[300px] bg-gradient-to-br from-amber-50 to-transparent -z-10 opacity-30"></div>

      <div className="container px-4 py-6 mx-auto max-w-7xl">
        <div className="bg-gradient-to-r from-amber-500 to-orange-600 text-white p-6 sm:p-8 rounded-lg mb-8 shadow-md">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center">
                <Users className="h-6 w-6 sm:h-8 sm:w-8 mr-2 sm:mr-3 text-amber-100" />
                {t("members.title")}
              </h1>
              <p className="text-amber-100 mt-2 max-w-2xl text-sm sm:text-base">
                {t("members.description")}
              </p>
            </div>
            <div className="flex gap-2 items-center bg-white/20 p-2 rounded-lg backdrop-blur-sm mt-4 md:mt-0 self-start md:self-auto">
              <Badge variant="outline" className="bg-white/30 text-white border-white/50 px-2 sm:px-3 py-1 sm:py-1.5 text-xs sm:text-sm font-medium whitespace-nowrap">
                <ScrollText className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                {t("members.membersLabel")}
              </Badge>
              <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4 text-amber-100" />
              <Badge className="px-2 sm:px-3 py-1 sm:py-1.5 bg-amber-100 text-amber-900 text-xs sm:text-sm">1220+</Badge>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-2">
            <Card className="overflow-hidden border border-amber-200 shadow-sm">
              <CardHeader className="bg-amber-50 pb-0">
                <div className="grid grid-cols-2 gap-1 p-1 rounded-md bg-amber-100/50">
                  <Button
                    variant={activeTab === "search" ? "default" : "secondary"}
                    className={`rounded-b-none py-3 font-medium text-base ${activeTab === "search" ? "bg-background border-b-0 text-amber-700 shadow-sm" : "text-amber-600 hover:text-amber-800 hover:bg-amber-50"}`}
                    onClick={() => setActiveTab("search")}
                  >
                    <Search className="mr-2 h-5 w-5" />
                    {t("members.tabs.search")}
                  </Button>
                  <Button
                    variant={activeTab === "register" ? "default" : "secondary"}
                    className={`rounded-b-none py-3 font-medium text-base ${activeTab === "register" ? "bg-background border-b-0 text-amber-700 shadow-sm" : "text-amber-600 hover:text-amber-800 hover:bg-amber-50"}`}
                    onClick={() => setActiveTab("register")}
                  >
                    <UserPlus className="mr-2 h-5 w-5" />
                    {t("members.tabs.update")}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-6 bg-gradient-to-b from-amber-50/50 to-transparent">
                {activeTab === "search" && (
                  <div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <Filter className="h-5 w-5 mr-2 text-amber-600" />
                          <h2 className="text-xl font-semibold text-amber-800">{t("members.search.filterTitle")}</h2>
                        </div>
                        <Badge variant="outline" className="bg-amber-100 text-amber-700 border-amber-200">
                          {t("members.search.quickFilter")}
                        </Badge>
                      </div>
                      <p className="text-amber-700 text-sm">{t("members.search.filterDescription")}</p>
                    </div>
                    
                    <div className="mt-4">
                      <SearchForm onSearch={handleSearch} />
                    </div>
                    
                    {showResults && Object.keys(searchCriteria).length > 0 && (
                      <div className="mt-8">
                        <div className="flex items-center mb-4">
                          <h3 className="text-xl font-semibold text-amber-800">{t("members.search.results")}</h3>
                          <div className="ml-auto flex gap-2">
                            <Badge variant="outline" className="bg-amber-100 text-amber-700 border-amber-200">
                              <Filter className="h-3 w-3 mr-1" />
                              {t("members.search.filtered")}
                            </Badge>
                          </div>
                        </div>
                        <MemberList searchCriteria={searchCriteria} />
                      </div>
                    )}
                  </div>
                )}

                {activeTab === "register" && (
                  <div>
                    <div className="space-y-2 mb-6">
                      <div className="flex items-center">
                        <UserPlus className="h-5 w-5 mr-2 text-amber-600" />
                        <h2 className="text-xl font-semibold text-amber-800">{t("members.update.title")}</h2>
                      </div>
                      <p className="text-amber-700 text-sm">{t("members.update.description")}</p>
                    </div>
                    <RegistrationForm />
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
          
          <div className="space-y-6">
            <BharuchDistrictMap />
            
            <Card className="overflow-hidden border-amber-200 shadow-sm">
              <CardHeader className="bg-amber-50 py-4">
                <div className="flex items-center space-x-2">
                  <Info className="h-5 w-5 text-amber-600" />
                  <h3 className="text-lg font-medium text-amber-800">{t("members.info.aboutTitle", "About Directory")}</h3>
                </div>
              </CardHeader>
              <CardContent className="p-4 bg-gradient-to-b from-amber-50/50 to-transparent">
                <p className="text-amber-700 text-sm mb-3">
                  {t("members.info.aboutDescription", "Our community directory contains information about Prajapati Samaj members from Bharuch district.")}
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-start">
                    <MapPin className="h-4 w-4 text-amber-500 mt-0.5 mr-2 flex-shrink-0" />
                    <p className="text-amber-700">
                      {t("members.info.districtInfo", "Bharuch district is home to many Prajapati families across several talukas including Bharuch, Ankleshwar, Jambusar, and more.")}
                    </p>
                  </div>
                  <div className="flex items-start">
                    <Users className="h-4 w-4 text-amber-500 mt-0.5 mr-2 flex-shrink-0" />
                    <p className="text-amber-700">
                      {t("members.info.membershipInfo", "Our directory helps community members stay connected and find each other easily.")}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}