import { useState } from "react";
import { useTranslation } from "react-i18next";
import { SearchMember } from "../../shared/schema";
import { useAuth } from "@/hooks/use-auth";

import MembersSearchForm from "@/components/members/search-form";
import MemberList from "@/components/members/member-list";
import UploadForm from "@/components/members/upload-form";
import { ProtectedRoute } from "@/components/auth/protected-route";

export default function MembersPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [searchCriteria, setSearchCriteria] = useState<SearchMember>({});
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = (criteria: SearchMember) => {
    setIsSearching(true);
    setSearchCriteria(criteria);
    // Small delay to show loading state
    setTimeout(() => setIsSearching(false), 500);
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col md:flex-row items-start justify-between gap-6">
        <div className="flex-1">
          <h1 className="text-3xl font-bold mb-4">{t("Community Members")}</h1>
          <p className="text-gray-500 mb-6">
            {t("Search through our community members in both Gujarati and English.")}
          </p>
        </div>
      </div>
      
      <MembersSearchForm onSearch={handleSearch} isSearching={isSearching} />
      
      {Object.values(searchCriteria).some(val => val && val.length > 0) && (
        <MemberList searchCriteria={searchCriteria} />
      )}
      
      {user?.role === "admin" && (
        <div className="mt-10 pt-6 border-t border-gray-200">
          <h2 className="text-2xl font-bold mb-4">{t("Admin Tools")}</h2>
          <UploadForm />
        </div>
      )}
    </div>
  );
}