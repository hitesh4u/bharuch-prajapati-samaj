import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar } from "@/components/ui/avatar";
import { User, MapPin, GraduationCap, Briefcase, Mail, Phone, Calendar, Clock } from "lucide-react";
import type { MatrimonialProfile } from "@shared/schema";
import { useTranslation } from "react-i18next";
import { format } from "date-fns";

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

export default function ProfileDetailsModal({ profile, open, onOpenChange, showFullContactInfo = false }: ProfileDetailsModalProps) {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold">{profile.name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Profile Header */}
          <div className="flex items-start gap-4">
            <Avatar className="h-24 w-24">
              {profile.profilePhoto ? (
                <img src={profile.profilePhoto} alt={profile.name} className="rounded-full" />
              ) : (
                <User className="h-12 w-12" />
              )}
            </Avatar>
            <div>
              <h3 className="text-xl font-semibold">{profile.name}</h3>
              <p className="text-muted-foreground">
                {calculateAge(new Date(profile.birthDate))} years | {profile.maritalStatus}
              </p>
              {/* Birth Date and Time */}
              <div className="flex flex-col gap-1 mt-2 text-sm">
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
              <p className="flex items-center gap-2 mt-2">
                <MapPin className="h-4 w-4" />
                {profile.location}
              </p>
            </div>
          </div>

          {/* Education & Career */}
          <div className="grid gap-4 md:grid-cols-2">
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

          {/* About & Expectations */}
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold mb-2">About</h4>
              <p className="text-muted-foreground">{profile.about}</p>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Partner Expectations</h4>
              <p className="text-muted-foreground">{profile.expectations}</p>
            </div>
          </div>

          {/* Contact Information */}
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
            {!showFullContactInfo && (
              <p className="mt-2 text-sm text-muted-foreground">
                For more details, please contact: <span className="font-medium">9429427319</span>
              </p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}