import { useTranslation } from "react-i18next";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PendingProfiles from "@/components/matrimonial/admin/pending-profiles";
import RejectedProfiles from "@/components/matrimonial/admin/rejected-profiles";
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
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all">All Profiles</TabsTrigger>
          <TabsTrigger value="pending">Pending Profiles</TabsTrigger>
          <TabsTrigger value="rejected">Rejected Profiles</TabsTrigger>
          <TabsTrigger value="archived">Archived</TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <AllProfiles />
        </TabsContent>

        <TabsContent value="pending">
          <PendingProfiles />
        </TabsContent>

        <TabsContent value="rejected">
          <RejectedProfiles />
        </TabsContent>

        <TabsContent value="archived">
          <ArchivedProfiles />
        </TabsContent>
      </Tabs>
    </div>
  );
}