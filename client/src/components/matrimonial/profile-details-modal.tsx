import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { Avatar } from "@/components/ui/avatar";
import { 
  User, MapPin, GraduationCap, Briefcase, Mail, Phone, Calendar, Clock, X, 
  AlertCircle, Heart, Home, Droplets, Utensils, Star, Users, UserCircle, 
  ScrollText, Building, SquareUser
} from "lucide-react";
import type { MatrimonialProfile, Sibling } from "@shared/schema";
import { useTranslation } from "react-i18next";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import ProfilePhotoGallery from "./profile-photo-gallery";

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
          <ProfilePhotoGallery
            photos={displayPhotos}
            profilePhoto={displayProfilePhoto}
            showFullGallery={true}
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
              <div className="flex flex-wrap gap-2 text-sm">
                {profile.isMangar && (
                  <Badge variant="outline" className="bg-green-100 text-green-800 hover:bg-green-200">
                    Mangal
                  </Badge>
                )}
                {profile.isSani && (
                  <Badge variant="outline" className="bg-blue-100 text-blue-800 hover:bg-blue-200">
                    Shani
                  </Badge>
                )}
                {profile.isVegetarian !== undefined && (
                  <Badge variant="outline" className={profile.isVegetarian ? "bg-green-100 text-green-800" : "bg-orange-100 text-orange-800"}>
                    <Utensils className="mr-1 h-3 w-3" />
                    {profile.isVegetarian ? "Vegetarian" : "Non-Vegetarian"}
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {/* Basic Information */}
          <div className="bg-accent/30 p-4 rounded-lg">
            <h4 className="font-semibold mb-3">Basic Information</h4>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">Birth Date:</span>
                <span className="text-sm">{format(new Date(profile.birthDate), 'MMMM d, yyyy')}</span>
              </div>
              
              {profile.birthTime && (
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">Birth Time:</span>
                  <span className="text-sm">{profile.birthTime}</span>
                </div>
              )}
              
              {profile.birthPlace && (
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">Birth Place:</span>
                  <span className="text-sm">{profile.birthPlace}</span>
                </div>
              )}
              
              <div className="flex items-center gap-2">
                <Heart className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">Height:</span>
                <span className="text-sm">{profile.height}</span>
              </div>
              
              {profile.weight && (
                <div className="flex items-center gap-2">
                  <Heart className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">Weight:</span>
                  <span className="text-sm">{profile.weight}</span>
                </div>
              )}
              
              {profile.bloodGroup && (
                <div className="flex items-center gap-2">
                  <Droplets className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">Blood Group:</span>
                  <span className="text-sm">{profile.bloodGroup}</span>
                </div>
              )}
            </div>
          </div>

          {/* Location Information */}
          <div className="bg-accent/30 p-4 rounded-lg">
            <h4 className="font-semibold mb-3">Location Information</h4>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-start gap-2">
                <Home className="h-4 w-4 text-primary mt-1" />
                <div>
                  <span className="text-sm font-medium">Current Location:</span>
                  <p className="text-sm">{profile.location}</p>
                </div>
              </div>
              
              {profile.nativePlace && (
                <div className="flex items-start gap-2">
                  <Building className="h-4 w-4 text-primary mt-1" />
                  <div>
                    <span className="text-sm font-medium">Native Place:</span>
                    <p className="text-sm">{profile.nativePlace}</p>
                  </div>
                </div>
              )}
              
              {profile.mosarPlace && (
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-primary mt-1" />
                  <div>
                    <span className="text-sm font-medium">Mosar Place:</span>
                    <p className="text-sm">{profile.mosarPlace}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {/* Education and Career */}
          <div className="bg-accent/30 p-4 rounded-lg">
            <h4 className="font-semibold mb-3">Education & Career</h4>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <GraduationCap className="h-4 w-4 text-primary mt-1" />
                  <div>
                    <span className="text-sm font-medium">Education:</span>
                    <p className="text-sm">{profile.education}</p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-start gap-2">
                  <Briefcase className="h-4 w-4 text-primary mt-1" />
                  <div>
                    <span className="text-sm font-medium">Occupation:</span>
                    <p className="text-sm">{profile.occupation}</p>
                  </div>
                </div>
                
                {profile.jobDescription && (
                  <div className="flex items-start gap-2">
                    <ScrollText className="h-4 w-4 text-primary mt-1" />
                    <div>
                      <span className="text-sm font-medium">Job Description:</span>
                      <p className="text-sm">{profile.jobDescription}</p>
                    </div>
                  </div>
                )}
                
                <div className="flex items-start gap-2">
                  <Star className="h-4 w-4 text-primary mt-1" />
                  <div>
                    <span className="text-sm font-medium">Annual Income:</span>
                    <p className="text-sm">{profile.income}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Family Information */}
          <div className="bg-accent/30 p-4 rounded-lg">
            <h4 className="font-semibold mb-3">Family Information</h4>
            <div className="grid gap-4 sm:grid-cols-2">
              {profile.fatherName && (
                <div className="flex items-start gap-2">
                  <UserCircle className="h-4 w-4 text-primary mt-1" />
                  <div>
                    <span className="text-sm font-medium">Father's Name:</span>
                    <p className="text-sm">{profile.fatherName}</p>
                    {profile.fatherOccupation && (
                      <p className="text-xs text-muted-foreground">Occupation: {profile.fatherOccupation}</p>
                    )}
                  </div>
                </div>
              )}
              
              {profile.motherName && (
                <div className="flex items-start gap-2">
                  <UserCircle className="h-4 w-4 text-primary mt-1" />
                  <div>
                    <span className="text-sm font-medium">Mother's Name:</span>
                    <p className="text-sm">{profile.motherName}</p>
                    {profile.motherOccupation && (
                      <p className="text-xs text-muted-foreground">Occupation: {profile.motherOccupation}</p>
                    )}
                  </div>
                </div>
              )}
            </div>
            
            {/* Siblings */}
            {profile.siblings && profile.siblings.length > 0 && (
              <div className="mt-4">
                <h5 className="text-sm font-medium mb-2">Siblings:</h5>
                <div className="space-y-2">
                  {profile.siblings.map((sibling: any, index: number) => (
                    <div key={index} className="flex items-start gap-2 border-b pb-2 last:border-0">
                      <Users className="h-4 w-4 text-primary mt-1" />
                      <div>
                        <p className="text-sm">
                          {sibling.name} ({sibling.relation}) - {sibling.age} years
                        </p>
                        {sibling.maritalStatus && (
                          <p className="text-xs text-muted-foreground">
                            Marital Status: {sibling.maritalStatus}
                          </p>
                        )}
                        {sibling.occupation && (
                          <p className="text-xs text-muted-foreground">
                            Occupation: {sibling.occupation}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          
          {/* About & Expectations */}
          <div className="bg-accent/30 p-4 rounded-lg space-y-4">
            <div>
              <h4 className="font-semibold mb-2">About</h4>
              <p className="text-sm">{profile.about}</p>
            </div>
            
            {profile.expectations && (
              <div>
                <h4 className="font-semibold mb-2">Partner Expectations</h4>
                <p className="text-sm">{profile.expectations}</p>
              </div>
            )}
          </div>

          {/* Contact Information */}
          <div className="bg-accent/50 p-4 rounded-lg space-y-3">
            <h4 className="font-semibold">Contact Information</h4>
            
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Phone:</span>
              <span className="text-sm">{profile.contact}</span>
            </p>
            
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Email:</span>
              <span className="text-sm">{profile.email}</span>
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