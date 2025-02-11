import { useQuery, useMutation } from "@tanstack/react-query";
import type { MatrimonialProfile } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { User, MapPin, GraduationCap, Briefcase, Eye, EyeOff } from "lucide-react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Avatar } from "@/components/ui/avatar";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import ProfileDetailsModal from "../profile-details-modal";
import AnimatedCountBadge from "@/components/ui/animated-count-badge";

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

export default function AllProfiles() {
  const { data: profiles, isLoading } = useQuery<MatrimonialProfile[]>({
    queryKey: ["/api/matrimonial/profiles/admin/all"],
  });

  const { t } = useTranslation();
  const { toast } = useToast();
  const [selectedProfile, setSelectedProfile] = useState<MatrimonialProfile | null>(null);

  const visibilityMutation = useMutation({
    mutationFn: async ({ id, isVisible }: { id: number; isVisible: boolean }) => {
      const res = await apiRequest("POST", `/api/matrimonial/profiles/${id}/visibility`, {
        isVisible,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/matrimonial/profiles/admin/all"] });
      queryClient.invalidateQueries({ queryKey: ["/api/matrimonial/profiles/search"] });
      toast({
        title: "Success",
        description: "Profile visibility updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update profile visibility",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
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
          </Card>
        ))}
      </div>
    );
  }

  if (!profiles?.length) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg">
        <User className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Profiles Found</h3>
        <p className="text-muted-foreground">
          There are no matrimonial profiles in the system
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Eye className="h-5 w-5 text-orange-500" />
          <h2 className="text-lg font-semibold">All Profiles</h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground mr-2">Total:</span>
          <AnimatedCountBadge count={profiles.length} maxCount={100} />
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
            <Card className={`p-6 ${!profile.isVisible ? 'bg-gray-50' : ''}`}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-4">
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
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">
                    {profile.isVisible ? 'Visible' : 'Hidden'}
                  </span>
                  <Switch
                    checked={profile.isVisible}
                    onCheckedChange={(checked) =>
                      visibilityMutation.mutate({ id: profile.id, isVisible: checked })
                    }
                  />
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
                <div className="flex items-center gap-2 text-sm">
                  <span className={`px-2 py-1 rounded-full ${
                    profile.isApproved 
                      ? 'bg-green-100 text-green-800' 
                      : profile.isRejected
                      ? 'bg-red-100 text-red-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {profile.isApproved 
                      ? 'Approved'
                      : profile.isRejected
                      ? 'Rejected'
                      : 'Pending'}
                  </span>
                  {profile.adminComment && (
                    <span className="text-muted-foreground">
                      Comment: {profile.adminComment}
                    </span>
                  )}
                </div>
              </div>
            </Card>
          </motion.div>
        ))}

        {selectedProfile && (
          <ProfileDetailsModal
            profile={selectedProfile}
            open={!!selectedProfile}
            onOpenChange={(open) => !open && setSelectedProfile(null)}
            showFullContactInfo={true}
          />
        )}
      </div>
    </div>
  );
}
