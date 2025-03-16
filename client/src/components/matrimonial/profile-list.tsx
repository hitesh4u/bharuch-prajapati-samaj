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
  const { user } = useAuth();
  const { t } = useTranslation();
  const { toast } = useToast();
  const [selectedProfile, setSelectedProfile] = useState<MatrimonialProfile | null>(null);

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

  // Fetch view count and remaining views only if user is authenticated
  const { data: viewData, isLoading: viewCountLoading, error: viewCountError } = useQuery({
    queryKey: ["/api/matrimonial/profiles/view-count"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/matrimonial/profiles/view-count");
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to fetch view count');
      }
      return res.json();
    },
    enabled: !!user, // Only run if user is logged in
  });

  const isLoading = profilesLoading || (user && viewCountLoading);

  const handleProfileSelect = async (profile: MatrimonialProfile) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please login to view profile details",
        variant: "default",
      });
      return;
    }

    if (!profile?.id || typeof profile.id !== 'number') {
      console.error("Invalid profile data:", profile);
      toast({
        title: "Error",
        description: "Invalid profile data - missing or invalid ID",
        variant: "destructive",
      });
      return;
    }

    setSelectedProfile(profile);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  // Filter out hidden profiles
  const visibleProfiles = profiles?.filter(profile => profile.isVisible) || [];

  return (
    <div className="space-y-6">
      {user && (
        <ViewLimitInfo
          viewData={viewData}
          viewCountError={viewCountError}
          isLoading={viewCountLoading}
        />
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Search className="h-5 w-5 text-gray-500" />
          <h2 className="text-lg font-semibold">Search Results</h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground mr-2">Found:</span>
          <AnimatedCountBadge count={visibleProfiles.length} maxCount={100} />
          <span className="text-sm text-muted-foreground ml-1">matching profiles</span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {visibleProfiles.map((profile, index) => (
          <motion.div
            key={profile.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start gap-4 mb-4">
                <Avatar className="h-16 w-16">
                  {profile.profilePhoto ? (
                    <img src={profile.profilePhoto} alt={profile.name} className="rounded-full" />
                  ) : (
                    <User className="h-8 w-8" />
                  )}
                </Avatar>
                <div>
                  <button
                    className="font-semibold text-lg hover:text-red-600"
                    onClick={() => handleProfileSelect(profile)}
                  >
                    {profile.name}
                  </button>
                  <p className="text-sm text-muted-foreground">
                    {calculateAge(new Date(profile.birthDate))} years | {profile.maritalStatus}
                  </p>
                </div>
              </div>

              <div className="space-y-3 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-gray-500" />
                  <span>{profile.education}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-gray-500" />
                  <span>{profile.occupation} | {profile.income}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-gray-500" />
                  <span>{profile.location}</span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t">
                <p className="text-sm line-clamp-2">{profile.about}</p>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {selectedProfile && (
        <ProfileDetailsModal
          profile={selectedProfile}
          open={!!selectedProfile}
          onOpenChange={(open) => !open && setSelectedProfile(null)}
          showFullContactInfo={false}
        />
      )}
    </div>
  );
}

interface ViewLimitInfoProps {
  viewData: any;
  viewCountError: any;
  isLoading: boolean;
}

function ViewLimitInfo({ viewData, viewCountError, isLoading }: ViewLimitInfoProps) {
  if (isLoading) {
    return (
      <Alert className="mb-6">
        <div className="flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" />
          <AlertDescription>
            Loading view limit...
          </AlertDescription>
        </div>
      </Alert>
    );
  }

  if (viewCountError) {
    return (
      <Alert className="mb-6" variant="destructive">
        <div className="flex items-center gap-2">
          <Eye className="h-4 w-4" />
          <AlertDescription>
            {viewCountError instanceof Error ? viewCountError.message : "Error loading view limit"}
          </AlertDescription>
        </div>
      </Alert>
    );
  }

  const { count = 0, limit = 0 } = viewData || {};
  const isLimitReached = count >= limit;

  return (
    <Alert className="mb-6" variant={isLimitReached ? "destructive" : "default"}>
      <div className="flex items-center gap-2">
        <Eye className="h-4 w-4" />
        <AlertDescription>
          {isLimitReached ? (
            <>
              Profile view limit reached (Used {count} of {limit} allowed views).
              Please contact admin for additional access.
            </>
          ) : (
            <>
              Profile Views: {count} used, {Math.max(0, limit - count)} remaining
            </>
          )}
        </AlertDescription>
      </div>
    </Alert>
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