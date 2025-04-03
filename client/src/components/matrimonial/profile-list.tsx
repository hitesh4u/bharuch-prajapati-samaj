import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { MatrimonialProfile, SearchMatrimonialProfile } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { apiRequest } from "@/lib/queryClient";
import { User, MapPin, GraduationCap, Briefcase, Heart, Search, Eye, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Avatar } from "@/components/ui/avatar";
import ProfileDetailsModal from "./profile-details-modal";
import AnimatedCountBadge from "@/components/ui/animated-count-badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

interface ProfileListProps {
  searchCriteria: SearchMatrimonialProfile;
}

export default function MatrimonialProfileList({ searchCriteria }: ProfileListProps) {
  const { user, isAdmin, isMatrimonialUser } = useAuth();
  const { t } = useTranslation();
  const { toast } = useToast();
  const [selectedProfile, setSelectedProfile] = useState<MatrimonialProfile | null>(null);
  
  // Show full contact info to all users as per client requirement
  const canViewFullContactInfo = true;

  // Fetch profiles
  const { data: profiles, isLoading: profilesLoading } = useQuery<MatrimonialProfile[]>({
    queryKey: ["/api/matrimonial/profiles/search", searchCriteria],
    queryFn: async () => {
      const res = await apiRequest("POST", "/api/matrimonial/profiles/search", searchCriteria);
      if (!res.ok) {
        throw new Error("Failed to fetch profiles");
      }
      const data = await res.json();
      console.log("Fetched profiles:", data);
      return data;
    },
  });

  const handleProfileSelect = async (profile: MatrimonialProfile) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please login to view profile details",
        variant: "default",
      });
      return;
    }

    setSelectedProfile(profile);
  };

  if (profilesLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] bg-white rounded-xl border shadow-md p-8">
        <div className="relative">
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 opacity-20 blur-md scale-110"></div>
          <div className="p-4 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 relative">
            <Loader2 className="h-8 w-8 text-white animate-spin" />
          </div>
        </div>
        <h3 className="mt-6 text-lg font-medium bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-700">
          {t("matrimonial.loading", "Searching for perfect matches...")}
        </h3>
      </div>
    );
  }

  // Filter out hidden profiles
  const visibleProfiles = profiles?.filter(profile => profile.isVisible) || [];
  
  if (visibleProfiles.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] bg-white rounded-xl border shadow-md p-8">
        <div className="p-4 rounded-full bg-gradient-to-br from-amber-500 to-orange-600">
          <Search className="h-8 w-8 text-white" />
        </div>
        <h3 className="mt-4 text-lg font-medium bg-clip-text text-transparent bg-gradient-to-r from-amber-600 to-orange-700">
          {t("matrimonial.noProfiles", "No matching profiles found")}
        </h3>
        <p className="text-gray-500 text-center mt-2 max-w-md">
          {t("matrimonial.tryAdjusting", "Try adjusting your search criteria to find more matches")}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-xl border shadow-md mb-2 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-600"></div>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white">
              <Search className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-semibold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-700">
              {t("matrimonial.searchResults", "Search Results")}
            </h2>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-full border border-blue-100">
            <span className="text-sm font-medium text-blue-700">{t("matrimonial.found", "Found")}:</span>
            <AnimatedCountBadge count={visibleProfiles.length} maxCount={100} />
            <span className="text-sm text-blue-700 ml-1">{t("matrimonial.matchingProfiles", "matching profiles")}</span>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {visibleProfiles.map((profile, index) => {
          // Generate a random gradient for each profile card
          const gradientMap = [
            { from: 'from-blue-500', to: 'to-indigo-600', bg: 'bg-blue-50', border: 'border-blue-100', text: 'text-blue-600' },
            { from: 'from-purple-500', to: 'to-violet-600', bg: 'bg-purple-50', border: 'border-purple-100', text: 'text-purple-600' },
            { from: 'from-emerald-500', to: 'to-teal-600', bg: 'bg-emerald-50', border: 'border-emerald-100', text: 'text-emerald-600' },
            { from: 'from-pink-500', to: 'to-rose-600', bg: 'bg-pink-50', border: 'border-pink-100', text: 'text-pink-600' },
            { from: 'from-amber-500', to: 'to-orange-600', bg: 'bg-amber-50', border: 'border-amber-100', text: 'text-amber-600' },
          ];
          
          const colorSet = gradientMap[index % gradientMap.length];
          
          return (
            <motion.div
              key={profile.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -5 }}
            >
              <Card className="relative overflow-hidden border border-gray-200 hover:shadow-xl transition-all duration-300 bg-white group">
                <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${colorSet.from} ${colorSet.to}`}></div>
                
                <div className="p-6">
                  <div className="flex items-start gap-5 mb-5">
                    <div className="relative">
                      <div className={`absolute inset-0 rounded-full bg-gradient-to-br ${colorSet.from} ${colorSet.to} opacity-20 
                        group-hover:opacity-40 transition-opacity duration-300 blur-md scale-110`}></div>
                      <Avatar className="h-20 w-20 ring-2 ring-white">
                        {profile.profilePhoto ? (
                          <img src={profile.profilePhoto} alt={profile.name} className="rounded-full" />
                        ) : (
                          <div className="flex items-center justify-center w-full h-full bg-gray-100 text-gray-400">
                            <User className="h-10 w-10" />
                          </div>
                        )}
                      </Avatar>
                    </div>
                    
                    <div className="flex-1">
                      <button
                        className={`font-semibold text-lg bg-clip-text text-transparent bg-gradient-to-r ${colorSet.from} ${colorSet.to}
                          group-hover:underline transition-all duration-300`}
                        onClick={() => handleProfileSelect(profile)}
                      >
                        {profile.name}
                      </button>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span className={`text-sm px-2 py-0.5 rounded-full ${colorSet.bg} ${colorSet.text} font-medium`}>
                          {calculateAge(new Date(profile.birthDate))} {t("matrimonial.years", "years")}
                        </span>
                        <span className={`text-sm px-2 py-0.5 rounded-full ${colorSet.bg} ${colorSet.text} font-medium`}>
                          {profile.maritalStatus}
                        </span>
                      </div>
                    </div>
                    
                    <button 
                      onClick={() => handleProfileSelect(profile)}
                      className={`p-2 rounded-full ${colorSet.bg} ${colorSet.text} hover:scale-110 transition-transform duration-300`}
                    >
                      <Eye className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="grid md:grid-cols-2 gap-3 my-4">
                    <div className={`flex items-center gap-3 p-3 rounded-lg ${colorSet.bg} border ${colorSet.border}`}>
                      <div className={`p-2 rounded-full bg-white ${colorSet.text}`}>
                        <GraduationCap className="h-4 w-4" />
                      </div>
                      <div className="overflow-hidden">
                        <div className="text-xs text-gray-500 font-medium">{t("education", "Education")}</div>
                        <div className="text-sm truncate">{profile.education}</div>
                      </div>
                    </div>
                    
                    <div className={`flex items-center gap-3 p-3 rounded-lg ${colorSet.bg} border ${colorSet.border}`}>
                      <div className={`p-2 rounded-full bg-white ${colorSet.text}`}>
                        <Briefcase className="h-4 w-4" />
                      </div>
                      <div className="overflow-hidden">
                        <div className="text-xs text-gray-500 font-medium">{t("occupation", "Occupation")}</div>
                        <div className="text-sm truncate">{profile.occupation}</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className={`flex items-center gap-3 p-3 rounded-lg ${colorSet.bg} border ${colorSet.border} mb-4`}>
                    <div className={`p-2 rounded-full bg-white ${colorSet.text}`}>
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 font-medium">{t("location", "Location")}</div>
                      <div className="text-sm">{profile.location}</div>
                    </div>
                  </div>

                  <div className="relative mt-4 pt-4 border-t">
                    <p className="text-sm text-gray-600 line-clamp-2">{profile.about}</p>
                    <div className={`absolute bottom-0 inset-x-0 h-8 bg-gradient-to-t from-white to-transparent 
                      pointer-events-none`}></div>
                  </div>
                  
                  <div className="mt-4 text-center">
                    <button 
                      onClick={() => handleProfileSelect(profile)}
                      className={`text-sm px-4 py-2 rounded-full bg-gradient-to-r ${colorSet.from} ${colorSet.to} 
                        text-white hover:shadow-md transition-shadow duration-300 focus:ring-2 focus:ring-offset-2 
                        focus:ring-opacity-50 focus:outline-none flex items-center gap-2 mx-auto`}
                    >
                      <Heart className="h-4 w-4" />
                      <span>{t("matrimonial.viewDetails", "View Details")}</span>
                    </button>
                  </div>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {selectedProfile && (
        <ProfileDetailsModal
          profile={selectedProfile}
          open={!!selectedProfile}
          onOpenChange={(open) => !open && setSelectedProfile(null)}
          showFullContactInfo={canViewFullContactInfo}
        />
      )}
    </div>
  );
}

function calculateAge(birthDate: Date): number {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }

  return age;
}