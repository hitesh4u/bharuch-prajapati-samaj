import { useQuery } from "@tanstack/react-query";
import type { MatrimonialProfile, SearchMatrimonialProfile } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/queryClient";
import { User, MapPin, GraduationCap, Briefcase, Heart, Search } from "lucide-react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Avatar } from "@/components/ui/avatar";
import { useState } from "react";
import ProfileDetailsModal from "./profile-details-modal";
import AnimatedCountBadge from "@/components/ui/animated-count-badge";

interface ProfileListProps {
  searchCriteria: SearchMatrimonialProfile;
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

function maskContactInfo(value: string): string {
  if (!value) return "";
  const length = value.length;
  const visiblePart = Math.min(4, Math.floor(length / 3));
  const firstPart = value.slice(0, visiblePart);
  const lastPart = value.slice(-visiblePart);
  const maskLength = length - (2 * visiblePart);
  return `${firstPart}${"*".repeat(maskLength)}${lastPart}`;
}

export default function MatrimonialProfileList({ searchCriteria }: ProfileListProps) {
  const { data: profiles, isLoading } = useQuery<MatrimonialProfile[]>({
    queryKey: ["/api/matrimonial/profiles/search", searchCriteria],
    queryFn: async () => {
      const res = await apiRequest("POST", "/api/matrimonial/profiles/search", searchCriteria);
      return res.json();
    },
  });

  const { t } = useTranslation();
  const [selectedProfile, setSelectedProfile] = useState<MatrimonialProfile | null>(null);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Search className="h-5 w-5 text-gray-500" />
            <h2 className="text-lg font-semibold">Search Results</h2>
          </div>
          <div className="text-sm text-muted-foreground">
            Loading profiles...
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="p-6 animate-pulse">
              <div className="flex items-start gap-4">
                <div className="h-16 w-16 rounded-full bg-gray-200"></div>
                <div className="flex-1 space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
              <div className="mt-4 space-y-3">
                <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!profiles?.length) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center py-12 bg-gray-50 rounded-lg"
      >
        <Heart className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Matches Found</h3>
        <p className="text-muted-foreground">
          Try adjusting your search criteria to find more profiles
        </p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Search className="h-5 w-5 text-gray-500" />
          <h2 className="text-lg font-semibold">Search Results</h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground mr-2">Found:</span>
          <AnimatedCountBadge count={profiles.length} maxCount={100} />
          <span className="text-sm text-muted-foreground ml-1">matching profiles</span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {profiles.map((profile, index) => (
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
                  <Button
                    variant="link"
                    className="p-0 h-auto font-semibold text-lg hover:text-red-600"
                    onClick={() => setSelectedProfile(profile)}
                  >
                    {profile.name}
                  </Button>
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

              <div className="mt-4 text-sm text-muted-foreground">
                <p>Contact: {maskContactInfo(profile.contact)}</p>
                <p>Email: {maskContactInfo(profile.email)}</p>
              </div>
            </Card>
          </motion.div>
        ))}

        {selectedProfile && (
          <ProfileDetailsModal
            profile={selectedProfile}
            open={!!selectedProfile}
            onOpenChange={(open) => !open && setSelectedProfile(null)}
          />
        )}
      </div>
    </div>
  );
}