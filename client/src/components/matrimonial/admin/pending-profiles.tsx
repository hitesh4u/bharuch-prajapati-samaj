import { useQuery, useMutation } from "@tanstack/react-query";
import type { MatrimonialProfile } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { User, MapPin, GraduationCap, Briefcase, Check, X } from "lucide-react";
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

export default function PendingProfiles() {
  const { data: profiles, isLoading } = useQuery<MatrimonialProfile[]>({
    queryKey: ["/api/matrimonial/profiles/pending"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/matrimonial/profiles/pending");
      return res.json();
    },
  });

  const { t } = useTranslation();
  const { toast } = useToast();
  const [comments, setComments] = useState<Record<number, string>>({});
  const [selectedProfile, setSelectedProfile] = useState<MatrimonialProfile | null>(null);

  const approvalMutation = useMutation({
    mutationFn: async ({ id, isApproved, comment }: { id: number; isApproved: boolean; comment?: string }) => {
      const res = await apiRequest("POST", `/api/matrimonial/profiles/${id}/approve`, {
        isApproved,
        adminComment: comment,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/matrimonial/profiles/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/matrimonial/profiles/search"] });
      toast({
        title: "Success",
        description: "Profile status updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update profile status",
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
        <Check className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Pending Profiles</h3>
        <p className="text-muted-foreground">
          All matrimonial profiles have been reviewed
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Check className="h-5 w-5 text-orange-500" />
          <h2 className="text-lg font-semibold">Pending Profiles</h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground mr-2">Total:</span>
          <AnimatedCountBadge count={profiles.length} maxCount={50} />
          <span className="text-sm text-muted-foreground ml-1">profiles awaiting review</span>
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
            <Card className="p-6">
              <div className="flex items-start gap-4 mb-4">
                <Avatar className="h-16 w-16">
                  {profile.photoUrl ? (
                    <img src={profile.photoUrl} alt={profile.name} className="rounded-full" />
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

              <div className="mt-4 space-y-4">
                <Textarea
                  placeholder="Add admin comments (optional)"
                  value={comments[profile.id] || ""}
                  onChange={(e) => setComments(prev => ({ ...prev, [profile.id]: e.target.value }))}
                />

                <div className="flex gap-2">
                  <Button
                    className="flex-1 bg-green-600 hover:bg-green-700"
                    onClick={() => approvalMutation.mutate({
                      id: profile.id,
                      isApproved: true,
                      comment: comments[profile.id]
                    })}
                    disabled={approvalMutation.isPending}
                  >
                    <Check className="mr-2 h-4 w-4" />
                    Approve
                  </Button>
                  <Button
                    variant="destructive"
                    className="flex-1"
                    onClick={() => approvalMutation.mutate({
                      id: profile.id,
                      isApproved: false,
                      comment: comments[profile.id]
                    })}
                    disabled={approvalMutation.isPending}
                  >
                    <X className="mr-2 h-4 w-4" />
                    Reject
                  </Button>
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
            showFullContactInfo={true} // Admin can see full contact info
          />
        )}
      </div>
    </div>
  );
}