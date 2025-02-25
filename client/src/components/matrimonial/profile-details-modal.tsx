import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { Avatar } from "@/components/ui/avatar";
import { User, MapPin, GraduationCap, Briefcase, Mail, Phone, Calendar, Clock, X } from "lucide-react";
import type { MatrimonialProfile } from "@shared/schema";
import { useTranslation } from "react-i18next";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import ProfilePhotoGallery from "./profile-photo-gallery";

interface ProfileDetailsModalProps {
  profile: MatrimonialProfile;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  showFullContactInfo?: boolean;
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

export default function ProfileDetailsModal({ 
  profile, 
  open, 
  onOpenChange, 
  showFullContactInfo = false 
}: ProfileDetailsModalProps) {
  const { t } = useTranslation();

  // For regular users, only show profile photo
  const displayPhotos = showFullContactInfo ? profile.photos || [] : [];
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
          {showFullContactInfo ? (
            <ProfilePhotoGallery 
              photos={displayPhotos} 
              profilePhoto={displayProfilePhoto}
              showFullGallery={true} 
            />
          ) : (
            <div className="relative">
              <div className="aspect-video rounded-lg overflow-hidden bg-gray-100">
                {displayProfilePhoto ? (
                  <img 
                    src={displayProfilePhoto} 
                    alt={profile.name} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <User className="h-16 w-16 text-gray-400" />
                  </div>
                )}
              </div>
              <p className="text-sm text-muted-foreground mt-2 italic">
                Contact admin to view full photo gallery
              </p>
            </div>
          )}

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
            {showFullContactInfo && (
              <p className="text-sm font-medium bg-primary/10 px-2 py-1 rounded inline-block mb-2">
                Profile ID: {profile.uniqueId}
              </p>
            )}
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4" />
              {showFullContactInfo ? profile.contact : maskContactInfo(profile.contact)}
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              {showFullContactInfo ? profile.email : maskContactInfo(profile.email)}
            </p>
            {!showFullContactInfo && (
              <p className="mt-2 text-sm text-muted-foreground">
                For more details, please contact admin and reference ID: {profile.uniqueId}
              </p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}