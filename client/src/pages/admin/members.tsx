import { useState } from "react";
import { Helmet } from "react-helmet";
import { useTranslation } from "react-i18next";
import { ProtectedRoute } from "@/components/auth/protected-route";
import MembersList from "@/components/members/admin/members-list";
import UploadForm from "@/components/members/admin/upload-form";
import RegistrationForm from "@/components/members/admin/registration-form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { UsersRound, Upload, UserPlus } from "lucide-react";

export default function AdminMembers() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("list");

  return (
    <ProtectedRoute adminOnly>
      <Helmet>
        <title>Members Management | Admin</title>
      </Helmet>

      <div className="container px-4 py-8 mx-auto max-w-7xl">
        <div className="flex flex-col items-start gap-4 md:flex-row md:justify-between md:items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{t("admin.members.title")}</h1>
            <p className="text-muted-foreground">
              {t("admin.members.description")}
            </p>
          </div>
        </div>

        <Separator className="my-6" />

        <Card className="overflow-hidden">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center">
              <UsersRound className="mr-2 h-5 w-5" />
              <span>{t("admin.members.management")}</span>
            </CardTitle>
            <CardDescription>
              {t("admin.members.managementDesc")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs 
              value={activeTab} 
              onValueChange={setActiveTab}
              className="w-full"
            >
              <TabsList className="mb-6 grid w-full grid-cols-3">
                <TabsTrigger value="list">
                  <UsersRound className="mr-2 h-4 w-4" />
                  {t("admin.members.listTab")}
                </TabsTrigger>
                <TabsTrigger value="upload">
                  <Upload className="mr-2 h-4 w-4" />
                  {t("admin.members.uploadTab")}
                </TabsTrigger>
                <TabsTrigger value="add">
                  <UserPlus className="mr-2 h-4 w-4" />
                  {t("admin.members.addTab")}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="list">
                <MembersList />
              </TabsContent>

              <TabsContent value="upload">
                <UploadForm />
              </TabsContent>

              <TabsContent value="add">
                <RegistrationForm />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}