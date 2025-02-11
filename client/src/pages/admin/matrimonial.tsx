import { useTranslation } from "react-i18next";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PendingProfiles from "@/components/matrimonial/admin/pending-profiles";
import RejectedProfiles from "@/components/matrimonial/admin/rejected-profiles";

export default function AdminMatrimonial() {
  const { t } = useTranslation();

  return (
    <div className="max-w-4xl mx-auto px-4">
      <h1 className="text-3xl font-bold mb-8">Matrimonial Profiles Management</h1>

      <Tabs defaultValue="pending" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="pending">Pending Profiles</TabsTrigger>
          <TabsTrigger value="rejected">Rejected Profiles</TabsTrigger>
        </TabsList>

        <TabsContent value="pending">
          <PendingProfiles />
        </TabsContent>

        <TabsContent value="rejected">
          <RejectedProfiles />
        </TabsContent>
      </Tabs>
    </div>
  );
}