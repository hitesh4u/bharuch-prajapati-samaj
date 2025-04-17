import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { calculateAge } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { Avatar } from "@/components/ui/avatar";
import { User, Pencil, Eye } from "lucide-react";
import ProfileDetailsModal from "./profile-details-modal";
import ProfileEditModal from "./profile-edit-modal";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { type MatrimonialProfile } from "@shared/schema";
import { queryClient } from "@/lib/queryClient";

export function UserProfileCards() {
  const { t } = useTranslation(['matrimonial', 'common']);
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [selectedProfile, setSelectedProfile] = useState<MatrimonialProfile | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingProfile, setEditingProfile] = useState<MatrimonialProfile | null>(null);

  // Fetch user's matrimonial profiles
  const { data: userProfiles, isLoading, error } = useQuery({
    queryKey: ['/api/matrimonial/profiles/user'],
    queryFn: async () => {
      const response = await fetch('/api/matrimonial/profiles/user');
      if (!response.ok) {
        throw new Error('Failed to fetch user profiles');
      }
      return response.json();
    },
    enabled: !!user, // Only run query if user is logged in
  });

  const handleProfileSelect = (profile: MatrimonialProfile) => {
    setSelectedProfile(profile);
    setShowDetailsModal(true);
  };

  const handleEditProfile = (profile: MatrimonialProfile) => {
    console.log("Edit button clicked for profile:", profile.id);
    
    try {
      // Store the profile data in the query cache for immediate access
      queryClient.setQueryData(['/api/matrimonial/profiles', profile.id.toString()], { 
        profile: profile 
      });
      
      console.log("Profile data added to query cache for immediate access:", profile.id);
      
      // Open the edit modal with this profile
      setEditingProfile(profile);
      setShowEditModal(true);
    } catch (error) {
      console.error("Failed to handle edit profile action:", error);
      toast({
        title: "Error",
        description: "Could not open the profile editor. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Define a consistent color set for profile cards
  const colorSet = {
    from: 'from-indigo-500',
    to: 'to-purple-600',
    bg: 'bg-indigo-100',
    text: 'text-indigo-700',
    border: 'border-indigo-300'
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-8">
        <div className="animate-pulse flex space-x-4">
          <div className="rounded-full bg-gray-200 h-12 w-12"></div>
          <div className="flex-1 space-y-4 py-1">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="space-y-2">
              <div className="h-4 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-center text-red-500">
        {t('common:error.failedToLoad', 'Failed to load your profiles. Please try again.')}
      </div>
    );
  }

  if (!userProfiles || userProfiles.length === 0) {
    return (
      <div className="p-6 bg-gray-50 rounded-lg text-center border-2 border-dashed border-gray-300">
        <User className="mx-auto h-12 w-12 text-gray-400 mb-3" />
        <h3 className="text-lg font-medium text-gray-900 mb-1">
          {t('matrimonial.noProfilesYet', 'No Profiles Yet')}
        </h3>
        <p className="text-gray-500 mb-4">
          {t('matrimonial.createYourFirstProfile', 'You have not created a matrimonial profile yet. Fill out the form to create your profile.')}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <div className="grid gap-4">
        {userProfiles.map((profile: MatrimonialProfile) => (
          <div
            key={profile.id}
            className="group relative overflow-hidden bg-white rounded-lg shadow-md hover:shadow-lg border border-gray-200 transition-all duration-300 p-4"
          >
            <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-indigo-500 to-purple-600 transform origin-left transition-transform duration-500"></div>
            
            <div className="flex items-start gap-3 sm:gap-5 mb-4 sm:mb-5">
              <div className="relative">
                <div className={`absolute inset-0 rounded-full bg-gradient-to-br ${colorSet.from} ${colorSet.to} opacity-20 
                  group-hover:opacity-40 transition-opacity duration-300 blur-md scale-110`}></div>
                <Avatar className="h-16 w-16 sm:h-20 sm:w-20 ring-2 ring-white">
                  {profile.profilePhoto ? (
                    <img src={profile.profilePhoto} alt={profile.name} className="rounded-full" />
                  ) : (
                    <div className="flex items-center justify-center w-full h-full bg-gray-100 text-gray-400">
                      <User className="h-8 w-8 sm:h-10 sm:w-10" />
                    </div>
                  )}
                </Avatar>
              </div>
              
              <div className="flex-1 min-w-0">
                <button
                  className={`font-semibold text-base sm:text-lg bg-clip-text text-transparent bg-gradient-to-r ${colorSet.from} ${colorSet.to}
                    group-hover:underline transition-all duration-300 line-clamp-1`}
                  onClick={() => handleProfileSelect(profile)}
                  aria-label={`View ${profile.name}'s profile`}
                >
                  {profile.name}
                </button>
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
                <button 
                  onClick={() => handleEditProfile(profile)}
                  className={`p-2 rounded-full bg-white border ${colorSet.border} ${colorSet.text} hover:scale-110 transition-transform duration-300 touch-manipulation`}
                  aria-label="Edit profile"
                >
                  <Pencil className="h-5 w-5" />
                </button>
                <button 
                  onClick={() => handleProfileSelect(profile)}
                  className={`p-2 rounded-full ${colorSet.bg} ${colorSet.text} hover:scale-110 transition-transform duration-300 touch-manipulation`}
                  aria-label="View details"
                >
                  <Eye className="h-5 w-5" />
                </button>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-2 sm:gap-4 mt-2">
              <div className="bg-gray-50 p-2 sm:p-3 rounded-md">
                <div className="text-xs text-gray-500 mb-0.5">{t("matrimonial.education", "Education")}</div>
                <div className="font-medium text-sm sm:text-base line-clamp-1">{profile.education}</div>
              </div>
              <div className="bg-gray-50 p-2 sm:p-3 rounded-md">
                <div className="text-xs text-gray-500 mb-0.5">{t("matrimonial.occupation", "Occupation")}</div>
                <div className="font-medium text-sm sm:text-base line-clamp-1">{profile.occupation}</div>
              </div>
              <div className="bg-gray-50 p-2 sm:p-3 rounded-md col-span-2">
                <div className="text-xs text-gray-500 mb-0.5">{t("matrimonial.location", "Location")}</div>
                <div className="font-medium text-sm sm:text-base line-clamp-1">{profile.location}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {selectedProfile && (
        <ProfileDetailsModal
          profile={selectedProfile}
          open={showDetailsModal}
          onOpenChange={setShowDetailsModal}
        />
      )}
      
      {editingProfile && (
        <ProfileEditModal
          profile={editingProfile}
          open={showEditModal}
          onOpenChange={(open) => {
            setShowEditModal(open);
            if (!open) {
              // Clean up when modal is closed
              setTimeout(() => setEditingProfile(null), 300);
            }
          }}
          onSaved={() => {
            // Refresh user profiles after saving
            queryClient.invalidateQueries({
              queryKey: ["/api/matrimonial/profiles/user"]
            });
          }}
        />
      )}
    </div>
  );
}

export default UserProfileCards;