import { useState, useEffect, useCallback } from "react";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import type { MatrimonialProfile, SearchMatrimonialProfile } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { User, MapPin, GraduationCap, Briefcase, Heart, Search, Eye, Loader2, Edit, Pencil } from "lucide-react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Avatar } from "@/components/ui/avatar";
import ProtectedImage from "@/components/ui/protected-image";
import ProfileDetailsModal from "./profile-details-modal";
import ProfileEditModal from "./profile-edit-modal";
import AnimatedCountBadge from "@/components/ui/animated-count-badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useAnalytics } from "@/hooks/use-analytics";
import { useLocation } from "wouter";

interface ProfileListProps {
  searchCriteria: SearchMatrimonialProfile;
}

export default function MatrimonialProfileList({ searchCriteria }: ProfileListProps) {
  const { user, isAdmin, isMatrimonialUser } = useAuth();
  const { t } = useTranslation();
  const { toast } = useToast();
  const { trackEvent } = useAnalytics();
  const [_, navigate] = useLocation();
  const [selectedProfile, setSelectedProfile] = useState<MatrimonialProfile | null>(null);
  const [editingProfile, setEditingProfile] = useState<MatrimonialProfile | null>(null);
  
  // Show full contact info to all users as per client requirement
  const canViewFullContactInfo = true;
  
  // Optimized user profiles query - only fetch when needed
  const { data: userProfiles } = useQuery<MatrimonialProfile[]>({
    queryKey: ["/api/matrimonial/profiles/user"],
    enabled: !!user && (isAdmin || isMatrimonialUser), // Only for users who can edit
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  // Optimized profiles fetch with better performance and error handling
  const {
    data: profilesData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: profilesLoading,
    error,
    isError
  } = useInfiniteQuery({
    queryKey: ["/api/matrimonial/profiles/search", searchCriteria],
    queryFn: async ({ pageParam = 1 }) => {
      const startTime = Date.now();
      console.log(`Starting search request for page ${pageParam} with criteria:`, searchCriteria);
      
      try {
        const res = await apiRequest("POST", `/api/matrimonial/profiles/search?page=${pageParam}&limit=6`, searchCriteria);
        
        if (!res.ok) {
          const errorText = await res.text();
          console.error(`Search failed with status ${res.status}:`, errorText);
          throw new Error(`Failed to fetch profiles: ${res.status} ${errorText}`);
        }
        
        const data = await res.json();
        
        const endTime = Date.now();
        console.log(`Frontend: Fetched ${data.length} profiles for page ${pageParam} in ${endTime - startTime}ms`);
        
        // Track search results in analytics for first page only
        if (pageParam === 1) {
          const criteriaString = Object.entries(searchCriteria)
            .filter(([_, value]) => value) // Filter out empty values
            .map(([key, _]) => key)
            .join(',');
          trackEvent({
            category: 'matrimonial',
            action: 'search_results',
            label: criteriaString,
            value: data.length
          });
        }
        
        return data;
      } catch (err) {
        console.error(`Error in search query:`, err);
        throw err;
      }
    },
    getNextPageParam: (lastPage, allPages) => {
      // If we got fewer than 6 profiles, we've reached the end
      if (lastPage.length < 6) return undefined;
      return allPages.length + 1;
    },
    initialPageParam: 1,
    staleTime: 2 * 60 * 1000, // Cache for 2 minutes
    refetchOnWindowFocus: false, // Prevent unnecessary refetches
    retry: 3, // Retry failed requests 3 times
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
  });

  // Flatten the pages into a single array
  const profiles = profilesData?.pages.flat() || [];
  
  // Debug logging for profile data
  useEffect(() => {
    console.log('Profile List Debug:', {
      profilesLoading,
      isError,
      error: error?.message,
      profilesData: profilesData?.pages?.length || 0,
      profilesCount: profiles.length,
      searchCriteria
    });
  }, [profilesLoading, isError, error, profilesData, profiles.length, searchCriteria]);

  // Infinite scroll handler
  const handleScroll = useCallback(() => {
    if (window.innerHeight + document.documentElement.scrollTop >= document.documentElement.offsetHeight - 1000) {
      if (hasNextPage && !isFetchingNextPage) {
        console.log("Loading next page...");
        fetchNextPage();
      }
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Add scroll event listener
  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  // Check if the current user owns the profile
  const isUserOwnProfile = (profile: MatrimonialProfile) => {
    if (!user || !userProfiles) return false;
    return userProfiles.some(userProfile => userProfile.id === profile.id);
  };
  
  // Open the edit profile modal
  const handleEditProfile = (profile: MatrimonialProfile) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please login to edit your profile",
        variant: "default",
      });
      return;
    }
    
    // Track edit action in analytics
    trackEvent({
      category: 'matrimonial', 
      action: 'edit_profile', 
      label: profile.uniqueId, 
      value: 1
    });
    
    // Store the profile data in the query cache for immediate access
    queryClient.setQueryData(['/api/matrimonial/profiles', profile.id.toString()], { 
      profile: profile 
    });
    
    // Open the edit modal instead of navigation
    setEditingProfile(profile);
  };
  
  const handleProfileSelect = async (profile: MatrimonialProfile) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please login to view profile details",
        variant: "default",
      });
      return;
    }

    // Track profile view in analytics
    trackEvent({
      category: 'matrimonial', 
      action: 'view_profile', 
      label: profile.uniqueId, 
      value: 1
    });
    
    setSelectedProfile(profile);
  };

  // Show error state if there's an error
  if (isError) {
    console.error("Profile loading error:", error);
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] bg-white rounded-xl border shadow-md p-8">
        <div className="p-4 rounded-full bg-red-100">
          <Search className="h-8 w-8 text-red-600" />
        </div>
        <h3 className="mt-4 text-lg font-medium text-red-700">
          Error Loading Profiles
        </h3>
        <p className="text-gray-500 text-center mt-2 max-w-md">
          {error?.message || "Failed to load matrimonial profiles. Please try again."}
        </p>
        <button 
          onClick={() => window.location.reload()} 
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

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
      <div className="bg-white p-4 sm:p-5 rounded-xl border shadow-md mb-2 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-600"></div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="p-2 sm:p-2.5 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white">
              <Search className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <h2 className="text-lg sm:text-xl font-semibold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-700">
              {t("matrimonial.searchResults", "Search Results")}
            </h2>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-blue-50 rounded-full border border-blue-100 self-start sm:self-auto">
            <span className="text-xs sm:text-sm font-medium text-blue-700">{t("matrimonial.found", "Found")}:</span>
            <AnimatedCountBadge count={visibleProfiles.length} maxCount={100} />
            <span className="text-xs sm:text-sm text-blue-700 ml-0.5 sm:ml-1 truncate">
              {t("matrimonial.matchingProfiles", "matching profiles")}
            </span>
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
                
                <div className="p-4 sm:p-6">
                  {/* Mobile-optimized header layout */}
                  <div className="flex items-start gap-3 sm:gap-5 mb-4 sm:mb-5">
                    <div className="relative">
                      <div className={`absolute inset-0 rounded-full bg-gradient-to-br ${colorSet.from} ${colorSet.to} opacity-20 
                        group-hover:opacity-40 transition-opacity duration-300 blur-md scale-110`}></div>
                      <Avatar className="h-16 w-16 sm:h-20 sm:w-20 ring-2 ring-white">
                        <ProtectedImage
                          src={profile.profilePhoto}
                          alt={profile.name}
                          className="h-full w-full rounded-full"
                          watermarkText={`${profile.uniqueId} • BPS`}
                          showWarning={true}
                        />
                      </Avatar>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <button
                          className={`font-semibold text-base sm:text-lg bg-clip-text text-transparent bg-gradient-to-r ${colorSet.from} ${colorSet.to}
                            group-hover:underline transition-all duration-300 line-clamp-1`}
                          onClick={() => handleProfileSelect(profile)}
                          aria-label={`View ${profile.name}'s profile`}
                        >
                          {profile.name}
                        </button>
                        <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-700 rounded-full font-mono font-medium border">
                          {profile.uniqueId}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-1">
                        <span className={`text-xs sm:text-sm px-2 py-0.5 rounded-full ${colorSet.bg} ${colorSet.text} font-medium`}>
                          {calculateAge(new Date(profile.birthDate))} {t("matrimonial.years", "years")}
                        </span>
                        <span className={`text-xs sm:text-sm px-2 py-0.5 rounded-full ${colorSet.bg} ${colorSet.text} font-medium`}>
                          {profile.maritalStatus}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      {isUserOwnProfile(profile) && (
                        <button 
                          onClick={() => handleEditProfile(profile)}
                          className={`p-2 rounded-full bg-white border ${colorSet.border} ${colorSet.text} hover:scale-110 transition-transform duration-300 touch-manipulation`}
                          aria-label="Edit profile"
                        >
                          <Pencil className="h-5 w-5" />
                        </button>
                      )}
                      <button 
                        onClick={() => handleProfileSelect(profile)}
                        className={`p-2 rounded-full ${colorSet.bg} ${colorSet.text} hover:scale-110 transition-transform duration-300 touch-manipulation`}
                        aria-label="View details"
                      >
                        <Eye className="h-5 w-5" />
                      </button>
                    </div>
                  </div>

                  {/* Mobile-optimized info cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 my-3 sm:my-4">
                    <div className={`flex items-center gap-2.5 sm:gap-3 p-2.5 sm:p-3 rounded-lg ${colorSet.bg} border ${colorSet.border}`}>
                      <div className={`p-1.5 sm:p-2 rounded-full bg-white ${colorSet.text} flex-shrink-0`}>
                        <GraduationCap className="h-4 w-4" />
                      </div>
                      <div className="overflow-hidden min-w-0">
                        <div className="text-xs text-gray-500 font-medium">{t("education", "Education")}</div>
                        <div className="text-sm truncate">{profile.education}</div>
                      </div>
                    </div>
                    
                    <div className={`flex items-center gap-2.5 sm:gap-3 p-2.5 sm:p-3 rounded-lg ${colorSet.bg} border ${colorSet.border}`}>
                      <div className={`p-1.5 sm:p-2 rounded-full bg-white ${colorSet.text} flex-shrink-0`}>
                        <Briefcase className="h-4 w-4" />
                      </div>
                      <div className="overflow-hidden min-w-0">
                        <div className="text-xs text-gray-500 font-medium">{t("occupation", "Occupation")}</div>
                        <div className="text-sm truncate">{profile.occupation}</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className={`flex items-center gap-2.5 sm:gap-3 p-2.5 sm:p-3 rounded-lg ${colorSet.bg} border ${colorSet.border} mb-3 sm:mb-4`}>
                    <div className={`p-1.5 sm:p-2 rounded-full bg-white ${colorSet.text} flex-shrink-0`}>
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div className="overflow-hidden min-w-0">
                      <div className="text-xs text-gray-500 font-medium">{t("location", "Location")}</div>
                      <div className="text-sm truncate">{profile.location}</div>
                    </div>
                  </div>

                  {/* Mobile-optimized about section */}
                  <div className="relative mt-3 sm:mt-4 pt-3 sm:pt-4 border-t">
                    <p className="text-xs sm:text-sm text-gray-600 line-clamp-2 sm:line-clamp-2">{profile.about}</p>
                    <div className={`absolute bottom-0 inset-x-0 h-8 bg-gradient-to-t from-white to-transparent 
                      pointer-events-none`}></div>
                  </div>
                  
                  {/* Mobile-optimized CTA button */}
                  <div className="mt-3 sm:mt-4 text-center">
                    <button 
                      onClick={() => handleProfileSelect(profile)}
                      className={`w-full sm:w-auto text-sm px-4 py-2.5 sm:py-2 rounded-full bg-gradient-to-r ${colorSet.from} ${colorSet.to} 
                        text-white hover:shadow-md transition-shadow duration-300 focus:ring-2 focus:ring-offset-2 
                        focus:ring-opacity-50 focus:outline-none flex items-center justify-center gap-2 mx-auto
                        active:scale-95 touch-manipulation`}
                      aria-label="View full profile details"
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

      {/* Loading indicator for infinite scroll */}
      {isFetchingNextPage && (
        <div className="flex justify-center items-center py-8">
          <div className="flex items-center gap-3">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
            <span className="text-muted-foreground">{t("common.loading", "Loading more profiles...")}</span>
          </div>
        </div>
      )}

      {/* End of results indicator */}
      {!hasNextPage && profiles.length > 0 && (
        <div className="flex justify-center items-center py-8">
          <span className="text-muted-foreground text-sm">
            {t("matrimonial.endOfResults", "You've seen all available profiles")}
          </span>
        </div>
      )}

      {selectedProfile && (
        <ProfileDetailsModal
          profile={selectedProfile}
          open={!!selectedProfile}
          onOpenChange={(open) => !open && setSelectedProfile(null)}
          showFullContactInfo={canViewFullContactInfo}
        />
      )}
      
      {/* Profile Edit Modal */}
      {editingProfile && (
        <ProfileEditModal
          profile={editingProfile}
          open={!!editingProfile}
          onOpenChange={(open) => !open && setEditingProfile(null)}
          onSaved={() => {
            // Refresh profile data after saving
            queryClient.invalidateQueries({
              queryKey: ["/api/matrimonial/profiles/search"]
            });
            queryClient.invalidateQueries({
              queryKey: ["/api/matrimonial/profiles/user"]
            });
          }}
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