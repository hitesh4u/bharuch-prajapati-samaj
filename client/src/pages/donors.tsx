import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import SearchForm from "@/components/donors/search-form";
import DonorList from "@/components/donors/donor-list";
import UploadForm from "@/components/donors/upload-form";
import { useState } from "react";
import type { SearchDonor } from "@shared/schema";

export default function Donors() {
  const [searchCriteria, setSearchCriteria] = useState<SearchDonor>({});

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Blood Donor Directory</h1>

      <Tabs defaultValue="search">
        <TabsList className="mb-6">
          <TabsTrigger value="search">Search Donors</TabsTrigger>
          <TabsTrigger value="upload">Upload Donor Data</TabsTrigger>
        </TabsList>

        <TabsContent value="search">
          <div className="space-y-6">
            <SearchForm onSearch={setSearchCriteria} />
            <DonorList searchCriteria={searchCriteria} />
          </div>
        </TabsContent>

        <TabsContent value="upload">
          <UploadForm />
        </TabsContent>
      </Tabs>
    </div>
  );
}
