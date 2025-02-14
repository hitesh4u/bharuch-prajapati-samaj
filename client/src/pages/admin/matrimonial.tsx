import { useTranslation } from "react-i18next";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AllProfiles from "@/components/matrimonial/admin/all-profiles";
import ArchivedProfiles from "@/components/matrimonial/admin/archived-profiles";
import ProfileLimitSettings from "@/components/matrimonial/admin/profile-limit-settings";

export default function AdminMatrimonial() {
  const { t } = useTranslation();

  return (
    <div className="max-w-4xl mx-auto px-4">
      <h1 className="text-3xl font-bold mb-8">Matrimonial Profiles Management</h1>

      <div className="mb-8">
        <ProfileLimitSettings />
      </div>

      <Tabs defaultValue="all" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="all">All Profiles</TabsTrigger>
          <TabsTrigger value="archived">Archived</TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <AllProfiles />
        </TabsContent>

        <TabsContent value="archived">
          <ArchivedProfiles />
        </TabsContent>
      </Tabs>
    </div>
  );
}