import { useState } from "react";
import { Helmet } from "react-helmet";
import { useTranslation } from "react-i18next";
import { SearchMember } from "@shared/schema";
import SearchForm from "@/components/members/search-form";
import MemberList from "@/components/members/member-list";
import RegistrationForm from "@/components/members/registration-form";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Search, UserPlus, Users, Filter, ScrollText, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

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

      <div className="container px-4 py-6 mx-auto max-w-7xl">
        <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-8 rounded-lg mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-foreground flex items-center">
                <Users className="h-8 w-8 mr-3 text-primary" />
                {t("members.title")}
              </h1>
              <p className="text-muted-foreground mt-2 max-w-2xl">
                {t("members.description")}
              </p>
            </div>
            <div className="flex gap-2 items-center">
              <Badge variant="outline" className="bg-background/80 text-primary px-3 py-1.5 text-sm font-medium">
                <ScrollText className="h-4 w-4 mr-1" />
                {t("totalMembers")}
              </Badge>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
              <Badge className="px-3 py-1.5">1220+</Badge>
            </div>
          </div>
        </div>

        <Card className="mb-8 overflow-hidden border shadow-sm">
          <CardHeader className="bg-muted/10 pb-0">
            <div className="grid grid-cols-2 gap-1 p-1 rounded-md bg-muted/20">
              <Button
                variant={activeTab === "search" ? "default" : "secondary"}
                className={`rounded-b-none py-3 font-medium text-base ${activeTab === "search" ? "bg-background border-b-0 text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
                onClick={() => setActiveTab("search")}
              >
                <Search className="mr-2 h-5 w-5" />
                {t("members.tabs.search")}
              </Button>
              <Button
                variant={activeTab === "register" ? "default" : "secondary"}
                className={`rounded-b-none py-3 font-medium text-base ${activeTab === "register" ? "bg-background border-b-0 text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
                onClick={() => setActiveTab("register")}
              >
                <UserPlus className="mr-2 h-5 w-5" />
                {t("members.tabs.update")}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {activeTab === "search" && (
              <div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Filter className="h-5 w-5 mr-2 text-primary" />
                      <h2 className="text-xl font-semibold">{t("members.search.filterTitle")}</h2>
                    </div>
                    <Badge variant="outline" className="bg-primary/5">
                      {t("members.search.quickFilter")}
                    </Badge>
                  </div>
                  <p className="text-muted-foreground text-sm">{t("members.search.filterDescription")}</p>
                </div>
                
                <div className="mt-4">
                  <SearchForm onSearch={handleSearch} />
                </div>
                
                {showResults && Object.keys(searchCriteria).length > 0 && (
                  <div className="mt-8">
                    <div className="flex items-center mb-4">
                      <h3 className="text-xl font-semibold">{t("members.search.results")}</h3>
                      <div className="ml-auto flex gap-2">
                        <Badge variant="outline" className="bg-primary/5">
                          <Filter className="h-3 w-3 mr-1" />
                          {t("filtered")}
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
                    <UserPlus className="h-5 w-5 mr-2 text-primary" />
                    <h2 className="text-xl font-semibold">{t("members.registration.title")}</h2>
                  </div>
                  <p className="text-muted-foreground text-sm">{t("members.registration.description")}</p>
                </div>
                <RegistrationForm />
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}