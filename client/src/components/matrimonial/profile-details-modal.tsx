import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { Avatar } from "@/components/ui/avatar";
import { User, MapPin, GraduationCap, Briefcase, Mail, Phone, Calendar, Clock, X } from "lucide-react";
import type { MatrimonialProfile } from "@shared/schema";
import { useTranslation } from "react-i18next";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import ProfilePhotoGallery from "./profile-photo-gallery";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface ProfileDetailsModalProps {
  profile: MatrimonialProfile;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  showFullContactInfo?: boolean;
}

export default function ProfileDetailsModal({
  profile,
  open,
  onOpenChange,
  showFullContactInfo = false
}: ProfileDetailsModalProps) {
  const { t } = useTranslation();

  console.log("ProfileDetailsModal - Profile data:", { profile, id: profile?.id });

  const { data: profileData, error: profileError } = useQuery({
    queryKey: ["/api/matrimonial/profiles", profile?.id],
    queryFn: async () => {
      if (!profile?.id) {
        throw new Error("Profile ID is required");
      }

      console.log("Fetching profile details for ID:", profile.id);
      const res = await apiRequest("GET", `/api/matrimonial/profiles/${profile.id}`);

      if (!res.ok) {
        const errorData = await res.json();
        console.error("Profile fetch error:", errorData);
        throw new Error(errorData.message || errorData.error || 'Failed to fetch profile details');
      }

      const data = await res.json();
      console.log("Profile fetch response:", data);
      return data;
    },
    enabled: open && !showFullContactInfo && Boolean(profile?.id),
    gcTime: 1000 * 60 // Cache for 1 minute
  });

  // Handle errors
  if (profileError) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-red-600">Error</DialogTitle>
          </DialogHeader>
          <Alert variant="destructive">
            <AlertDescription>
              {profileError instanceof Error ? profileError.message : 'Failed to load profile details'}
            </AlertDescription>
          </Alert>
          <div className="flex justify-end">
            <DialogClose asChild>
              <Button variant="outline">Close</Button>
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // For regular users, show profile photo and 2 additional photos (blurred)
  const displayPhotos = profile.photos || [];
  const displayProfilePhoto = profile.profilePhoto || null;


  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="fixed top-4 right-4 z-50">
          <DialogClose asChild>
            <Button variant="ghost" className="h-6 w-6 p-0 rounded-full bg-background/80 backdrop-blur-sm hover:bg-background/90">
              <X className="h-4 w-4" />
            </Button>
          </DialogClose>
        </div>

        <DialogHeader className="pt-6 sm:pt-8">
          <DialogTitle className="text-2xl font-semibold">{profile.name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 pb-6">
          {!showFullContactInfo && profileData?.profile && (
            <div className="bg-primary/10 p-4 rounded-lg mb-6">
              <p className="text-sm font-medium flex items-center gap-2">
                <span className="text-primary">Reference ID: {profileData.profile.uniqueId}</span>
                {profileData.viewsRemaining !== undefined && (
                  <span className="text-muted-foreground">
                    ({profileData.viewsRemaining} views remaining)
                  </span>
                )}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Please contact admin with this ID for full profile access
              </p>
            </div>
          )}

          <ProfilePhotoGallery
            photos={displayPhotos}
            profilePhoto={displayProfilePhoto}
            showFullGallery={showFullContactInfo}
          />

          <div className="flex flex-col sm:flex-row items-start gap-4">
            <Avatar className="h-24 w-24">
              {profile.profilePhoto ? (
                <img src={profile.profilePhoto} alt={profile.name} className="rounded-full" />
              ) : (
                <User className="h-12 w-12" />
              )}
            </Avatar>
            <div className="space-y-2">
              <h3 className="text-xl font-semibold">{profile.name}</h3>
              <p className="text-muted-foreground">
                {calculateAge(new Date(profile.birthDate))} years | {profile.maritalStatus}
              </p>
              <div className="flex gap-2 text-sm">
                {profile.isMangar && (
                  <span className="px-2 py-1 bg-green-100 text-green-800 rounded">
                    Mangal
                  </span>
                )}
                {profile.isSani && (
                  <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded">
                    Shani
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-1 text-sm">
                <p className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Birth Date: {format(new Date(profile.birthDate), 'MMMM d, yyyy')}
                </p>
                {profile.birthTime && (
                  <p className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    Birth Time: {profile.birthTime}
                  </p>
                )}
              </div>
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                {profile.location}
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <h4 className="font-semibold">Education</h4>
              <p className="flex items-center gap-2">
                <GraduationCap className="h-4 w-4" />
                {profile.education}
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold">Career</h4>
              <p className="flex items-center gap-2">
                <Briefcase className="h-4 w-4" />
                {profile.occupation}
              </p>
              <p className="text-muted-foreground">Annual Income: {profile.income}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <h4 className="font-semibold mb-2">About</h4>
              <p className="text-muted-foreground">{profile.about}</p>
            </div>
            {profile.expectations && (
              <div>
                <h4 className="font-semibold mb-2">Partner Expectations</h4>
                <p className="text-muted-foreground">{profile.expectations}</p>
              </div>
            )}
          </div>

          <div className="bg-accent/50 p-4 rounded-lg space-y-2">
            <h4 className="font-semibold">Contact Information</h4>
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4" />
              {showFullContactInfo ? profile.contact : maskContactInfo(profile.contact)}
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              {showFullContactInfo ? profile.email : maskContactInfo(profile.email)}
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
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

function maskContactInfo(value: string): string {
  if (!value) return "";
  const length = value.length;
  const visiblePart = Math.min(4, Math.floor(length / 3));
  const firstPart = value.slice(0, visiblePart);
  const lastPart = value.slice(-visiblePart);
  const maskLength = length - (2 * visiblePart);
  return `${firstPart}${"*".repeat(maskLength)}${lastPart}`;
}