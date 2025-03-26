import { useState } from "react";
import { Helmet } from "react-helmet";
import { useTranslation } from "react-i18next";
import { SearchMember } from "@shared/schema";
import SearchForm from "@/components/members/search-form";
import MemberList from "@/components/members/member-list";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Users, Search, UserPlus } from "lucide-react";

export default function Members() {
  const { t } = useTranslation();
  const [searchCriteria, setSearchCriteria] = useState<SearchMember>({});
  const [activeTab, setActiveTab] = useState("search");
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

      <div className="container px-4 py-8 mx-auto max-w-6xl">
        <div className="flex flex-col items-start gap-4 md:flex-row md:justify-between md:items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{t("members.title")}</h1>
            <p className="text-muted-foreground">
              {t("members.title")}
            </p>
          </div>
        </div>

        <Separator className="my-6" />

        <Card className="mb-8 overflow-hidden">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center">
              <Users className="mr-2 h-5 w-5" />
              <span>{t("members.title")}</span>
            </CardTitle>
            <CardDescription>
              {t("members.title")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs 
              value={activeTab} 
              onValueChange={setActiveTab}
              className="w-full"
            >
              <TabsList className="mb-6 grid w-full grid-cols-2">
                <TabsTrigger value="search">
                  <Search className="mr-2 h-4 w-4" />
                  {t("members.tabs.search")}
                </TabsTrigger>
                <TabsTrigger value="register">
                  <UserPlus className="mr-2 h-4 w-4" />
                  {t("members.tabs.update")}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="search">
                <SearchForm onSearch={handleSearch} />
                
                {showResults && Object.keys(searchCriteria).length > 0 && (
                  <div className="mt-8">
                    <h3 className="text-xl font-semibold mb-4">{t("members.search.results")}</h3>
                    <MemberList searchCriteria={searchCriteria} />
                  </div>
                )}
              </TabsContent>

              <TabsContent value="register">
                <div className="text-center py-10">
                  <h3 className="text-lg font-medium mb-4">{t("members.update.title")}</h3>
                  <p className="text-muted-foreground mb-6">
                    {t("members.update.description")}
                  </p>
                  {/* Registration form will be added here */}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </>
  );
}