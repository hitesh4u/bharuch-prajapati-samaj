import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AllProfiles from "@/components/matrimonial/admin/all-profiles";
import ProfileLimitSettings from "@/components/matrimonial/admin/profile-limit-settings";
import MatrimonialBackup from "@/pages/admin/matrimonial-backup";
import { Users, Settings, Database } from "lucide-react";

export default function AdminMatrimonial() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("profiles");

  return (
    <div className="max-w-6xl mx-auto px-4">
      <h1 className="text-3xl font-bold mb-8">Matrimonial Management</h1>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="profiles" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Profile Management
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Settings
          </TabsTrigger>
          <TabsTrigger value="backup" className="flex items-center gap-2">
            <Database className="h-4 w-4" />
            Data Backup
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profiles" className="mt-6">
          <AllProfiles />
        </TabsContent>

        <TabsContent value="settings" className="mt-6">
          <ProfileLimitSettings />
        </TabsContent>

        <TabsContent value="backup" className="mt-6">
          <MatrimonialBackup />
        </TabsContent>
      </Tabs>
    </div>
  );
}