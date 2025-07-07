import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { Avatar } from "@/components/ui/avatar";
import ProtectedImage from "@/components/ui/protected-image";
import { 
  User, MapPin, GraduationCap, Briefcase, Mail, Phone, Calendar, Clock, X, 
  AlertCircle, Heart, Home, Droplets, Utensils, Star, Users, UserCircle, 
  ScrollText, Building, SquareUser, Info, Cake, Scale, Ruler, ChefHat, 
  Activity, BookOpen, Landmark, HelpCircle, CaseSensitive, Coins, Award,
  ImageIcon, ChevronLeft, ChevronRight, User2
} from "lucide-react";
import type { MatrimonialProfile, Sibling } from "@shared/schema";
import { useTranslation } from "react-i18next";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import ProfilePhotoGallery from "./profile-photo-gallery";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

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
  const { t } = useTranslation(['matrimonial', 'common']);
  const [activeTab, setActiveTab] = useState<string>("profile");
  
  // For regular users, show profile photo and 2 additional photos (blurred)
  const displayPhotos = profile.photos || [];
  const displayProfilePhoto = profile.profilePhoto || null;
  
  // State for image viewer
  const [activePhotoIndex, setActivePhotoIndex] = useState<number>(-1);
  const allPhotos = [displayProfilePhoto, ...displayPhotos].filter(Boolean) as string[];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto p-3 sm:p-6 w-[95vw] sm:w-auto">
        <div className="fixed top-2 sm:top-4 right-2 sm:right-4 z-50">
          <DialogClose asChild>
            <Button variant="ghost" className="h-7 w-7 sm:h-8 sm:w-8 p-0 rounded-full bg-background/80 backdrop-blur-sm hover:bg-background/90 touch-manipulation">
              <X className="h-4 w-4 sm:h-5 sm:w-5" />
            </Button>
          </DialogClose>
        </div>
        
        {/* Photo Lightbox - Mobile Optimized */}
        {activePhotoIndex >= 0 && (
          <div 
            className="fixed inset-0 bg-black/95 z-[100] flex items-center justify-center p-2 sm:p-4 touch-manipulation"
            onClick={() => setActivePhotoIndex(-1)}
          >
            <div className="absolute top-2 sm:top-4 right-2 sm:right-4 z-10">
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-black/50 hover:bg-black/70 text-white touch-manipulation"
                onClick={(e) => {
                  e.stopPropagation();
                  setActivePhotoIndex(-1);
                }}
                aria-label="Close photo viewer"
              >
                <X className="h-5 w-5 sm:h-6 sm:w-6" />
              </Button>
            </div>
            
            <div className="relative max-w-5xl max-h-[90vh] w-full">
              {/* Swipeable Area */}
              <div 
                className="w-full h-full touch-manipulation" 
                onClick={(e) => e.stopPropagation()}
              >
                <ProtectedImage
                  src={allPhotos[activePhotoIndex]}
                  alt={`Photo ${activePhotoIndex + 1}`}
                  className="object-contain w-full h-full max-h-[75vh] sm:max-h-[80vh] mx-auto"
                  watermarkText={`${profile.uniqueId} • BPS`}
                  showWarning={true}
                />
              </div>
              
              {/* Mobile-optimized photo indicators */}
              {allPhotos.length > 1 && (
                <div className="absolute bottom-2 sm:bottom-4 left-0 right-0 flex justify-center gap-1 sm:gap-2 px-2">
                  {allPhotos.map((_, index) => (
                    <Button
                      key={index}
                      variant={index === activePhotoIndex ? "default" : "outline"}
                      size="icon"
                      className="h-6 w-6 sm:h-8 sm:w-8 rounded-full touch-manipulation"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActivePhotoIndex(index);
                      }}
                      aria-label={`Go to photo ${index + 1}`}
                    >
                      <span className="text-xs sm:text-sm">{index + 1}</span>
                    </Button>
                  ))}
                </div>
              )}
              
              {/* Navigation Buttons - Larger touch targets for mobile */}
              {allPhotos.length > 1 && (
                <>
                  {activePhotoIndex > 0 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute left-1 sm:left-4 top-1/2 transform -translate-y-1/2 h-12 w-12 sm:h-14 sm:w-14 rounded-full bg-black/40 hover:bg-black/60 text-white touch-manipulation"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActivePhotoIndex(prev => prev - 1);
                      }}
                      aria-label="Previous photo"
                    >
                      <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
                    </Button>
                  )}
                  
                  {activePhotoIndex < allPhotos.length - 1 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 sm:right-4 top-1/2 transform -translate-y-1/2 h-12 w-12 sm:h-14 sm:w-14 rounded-full bg-black/40 hover:bg-black/60 text-white touch-manipulation"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActivePhotoIndex(prev => prev + 1);
                      }}
                      aria-label="Next photo"
                    >
                      <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
                    </Button>
                  )}
                </>
              )}
              
              {/* Photo counter for mobile */}
              <div className="absolute top-2 left-2 py-1 px-2 bg-black/60 text-white text-xs rounded-md">
                {activePhotoIndex + 1} / {allPhotos.length}
              </div>
            </div>
          </div>
        )}

        {/* Photo Gallery Section at the top */}
        <div className="mb-6 overflow-hidden rounded-lg border shadow">
          <div 
            className="relative bg-accent/20 aspect-[16/9] overflow-hidden cursor-pointer"
            onClick={() => profile.profilePhoto && setActivePhotoIndex(0)}
          >
            <ProtectedImage
              src={profile.profilePhoto}
              alt={profile.name}
              className="w-full h-full object-cover"
              watermarkText={`${profile.uniqueId} • BPS`}
              showWarning={true}
            />
            
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
              <h2 className="text-xl sm:text-2xl font-bold text-white">{profile.name}</h2>
              <div className="flex flex-wrap gap-2 mt-1 text-white/80">
                <span className="text-sm">
                  {calculateAge(new Date(profile.birthDate))} years | {profile.maritalStatus}
                </span>
                <span className="text-sm">•</span>
                <span className="text-sm">{profile.location}</span>
              </div>
            </div>
          </div>
          
          {/* Thumbnail Row */}
          {displayPhotos && displayPhotos.length > 0 && (
            <div className="flex overflow-x-auto scrollbar-hide bg-card p-2 gap-2">
              {/* Profile photo thumbnail */}
              {profile.profilePhoto && (
                <div 
                  className="flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded overflow-hidden ring-2 ring-primary cursor-pointer"
                  onClick={() => setActivePhotoIndex(0)}
                >
                  <ProtectedImage
                    src={profile.profilePhoto}
                    alt="Profile"
                    className="w-full h-full object-cover"
                    watermarkText={`${profile.uniqueId}`}
                    showWarning={false}
                  />
                </div>
              )}
              
              {/* Other photos thumbnails */}
              {displayPhotos.map((photo, index) => (
                <div 
                  key={index}
                  className="flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded overflow-hidden border hover:ring-2 hover:ring-primary cursor-pointer"
                  onClick={() => setActivePhotoIndex(profile.profilePhoto ? index + 1 : index)}
                >
                  <ProtectedImage
                    src={photo}
                    alt={`Photo ${index+1}`}
                    className="w-full h-full object-cover"
                    watermarkText={`${profile.uniqueId}`}
                    showWarning={false}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="flex flex-wrap items-center gap-2 mb-4">
          {profile.isMangar && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Badge variant="outline" className="bg-green-100 text-green-800 hover:bg-green-200">
                    Mangal
                  </Badge>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Manglik status</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
          {profile.isSani && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Badge variant="outline" className="bg-blue-100 text-blue-800 hover:bg-blue-200">
                    Shani
                  </Badge>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Shani dosha in horoscope</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
          {profile.isVegetarian !== undefined && (
            <Badge variant="outline" className={profile.isVegetarian ? "bg-green-100 text-green-800" : "bg-orange-100 text-orange-800"}>
              <Utensils className="mr-1 h-3 w-3" />
              {profile.isVegetarian ? "Vegetarian" : "Non-Vegetarian"}
            </Badge>
          )}
        </div>

        <Tabs defaultValue="profile" className="mt-2" onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-4 w-full mb-4 p-1 bg-gradient-to-r from-blue-50 via-purple-50 to-pink-50 rounded-lg shadow-sm">
            <TabsTrigger 
              value="profile" 
              className="flex gap-1.5 items-center justify-center relative overflow-hidden transition-all duration-300 hover:shadow-md data-[state=active]:bg-gradient-to-br data-[state=active]:from-blue-500 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg py-2.5"
              aria-label={t("matrimonial.profile.tabs.profile", "Profile")}
            >
              <User className="h-4 w-4 sm:h-4.5 sm:w-4.5 transition-transform duration-300 group-hover:scale-110" />
              <span className="hidden sm:inline text-sm sm:text-base font-medium ml-1">{t("matrimonial.profile.tabs.profile", "Profile")}</span>
              <span className="block sm:hidden text-[10px] absolute -bottom-1 left-0 right-0 text-center text-[8px] sm:text-xs opacity-80">
                {t("matrimonial.profile.tabs.profile", "Profile")}
              </span>
            </TabsTrigger>
            <TabsTrigger 
              value="career" 
              className="flex gap-1.5 items-center justify-center relative overflow-hidden transition-all duration-300 hover:shadow-md data-[state=active]:bg-gradient-to-br data-[state=active]:from-indigo-500 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-lg py-2.5"
              aria-label={t("matrimonial.profile.tabs.career", "Career")}
            >
              <Briefcase className="h-4 w-4 sm:h-4.5 sm:w-4.5 transition-transform duration-300 group-hover:scale-110" />
              <span className="hidden sm:inline text-sm sm:text-base font-medium ml-1">{t("matrimonial.profile.tabs.career", "Career")}</span>
              <span className="block sm:hidden text-[10px] absolute -bottom-1 left-0 right-0 text-center text-[8px] sm:text-xs opacity-80">
                {t("matrimonial.profile.tabs.career", "Career")}
              </span>
            </TabsTrigger>
            <TabsTrigger 
              value="family" 
              className="flex gap-1.5 items-center justify-center relative overflow-hidden transition-all duration-300 hover:shadow-md data-[state=active]:bg-gradient-to-br data-[state=active]:from-purple-500 data-[state=active]:to-pink-600 data-[state=active]:text-white data-[state=active]:shadow-lg py-2.5"
              aria-label={t("matrimonial.profile.tabs.family", "Family")}
            >
              <Users className="h-4 w-4 sm:h-4.5 sm:w-4.5 transition-transform duration-300 group-hover:scale-110" />
              <span className="hidden sm:inline text-sm sm:text-base font-medium ml-1">{t("matrimonial.profile.tabs.family", "Family")}</span>
              <span className="block sm:hidden text-[10px] absolute -bottom-1 left-0 right-0 text-center text-[8px] sm:text-xs opacity-80">
                {t("matrimonial.profile.tabs.family", "Family")}
              </span>
            </TabsTrigger>
            <TabsTrigger 
              value="contact" 
              className="flex gap-1.5 items-center justify-center relative overflow-hidden transition-all duration-300 hover:shadow-md data-[state=active]:bg-gradient-to-br data-[state=active]:from-pink-500 data-[state=active]:to-rose-600 data-[state=active]:text-white data-[state=active]:shadow-lg py-2.5"
              aria-label={t("matrimonial.profile.tabs.contact", "Contact")}
            >
              <Phone className="h-4 w-4 sm:h-4.5 sm:w-4.5 transition-transform duration-300 group-hover:scale-110" />
              <span className="hidden sm:inline text-sm sm:text-base font-medium ml-1">{t("matrimonial.profile.tabs.contact", "Contact")}</span>
              <span className="block sm:hidden text-[10px] absolute -bottom-1 left-0 right-0 text-center text-[8px] sm:text-xs opacity-80">
                {t("matrimonial.profile.tabs.contact", "Contact")}
              </span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="mt-0 space-y-6">
            {/* Basic Information Card - Mobile optimized */}
            <div className="bg-white p-4 sm:p-6 rounded-xl border shadow-md overflow-hidden relative">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-600"></div>
              <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-5">
                <div className="p-2 sm:p-2.5 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                  <Info className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <h3 className="text-base sm:text-lg font-semibold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-700">
                  {t("matrimonial.register.form.basicInformation", "Basic Information")}
                </h3>
              </div>
              
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-blue-50/40 hover:bg-blue-50/80 transition-all duration-300 border border-blue-100">
                  <div className="p-2 rounded-full bg-blue-100 text-blue-600">
                    <Cake className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs text-blue-700/70 font-medium">{t("matrimonial.register.form.birthDate", "Birth Date")}</div>
                    <div className="font-medium">{format(new Date(profile.birthDate), 'MMMM d, yyyy')}</div>
                  </div>
                </div>
                
                {profile.birthTime && (
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-blue-50/40 hover:bg-blue-50/80 transition-all duration-300 border border-blue-100">
                    <div className="p-2 rounded-full bg-blue-100 text-blue-600">
                      <Clock className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-xs text-blue-700/70 font-medium">{t("matrimonial.register.form.birthTime", "Birth Time")}</div>
                      <div className="font-medium">{profile.birthTime}</div>
                    </div>
                  </div>
                )}
                
                {profile.birthPlace && (
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-blue-50/40 hover:bg-blue-50/80 transition-all duration-300 border border-blue-100">
                    <div className="p-2 rounded-full bg-blue-100 text-blue-600">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-xs text-blue-700/70 font-medium">{t("matrimonial.register.form.birthPlace", "Birth Place")}</div>
                      <div className="font-medium">{profile.birthPlace}</div>
                    </div>
                  </div>
                )}
                
                <div className="flex items-center gap-3 p-3 rounded-lg bg-blue-50/40 hover:bg-blue-50/80 transition-all duration-300 border border-blue-100">
                  <div className="p-2 rounded-full bg-blue-100 text-blue-600">
                    <Ruler className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs text-blue-700/70 font-medium">{t("matrimonial.register.form.height", "Height")}</div>
                    <div className="font-medium">{profile.height}</div>
                  </div>
                </div>
                
                {profile.weight && (
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-blue-50/40 hover:bg-blue-50/80 transition-all duration-300 border border-blue-100">
                    <div className="p-2 rounded-full bg-blue-100 text-blue-600">
                      <Scale className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-xs text-blue-700/70 font-medium">{t("matrimonial.register.form.weight", "Weight")}</div>
                      <div className="font-medium">{profile.weight}</div>
                    </div>
                  </div>
                )}
                
                {profile.bloodGroup && (
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-blue-50/40 hover:bg-blue-50/80 transition-all duration-300 border border-blue-100">
                    <div className="p-2 rounded-full bg-blue-100 text-blue-600">
                      <Droplets className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-xs text-blue-700/70 font-medium">{t("matrimonial.register.form.bloodGroup", "Blood Group")}</div>
                      <div className="font-medium">{profile.bloodGroup}</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            {/* Location Information Card - Mobile optimized */}
            <div className="bg-white p-4 sm:p-6 rounded-xl border shadow-md overflow-hidden relative">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-500 to-teal-600"></div>
              <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-5">
                <div className="p-2 sm:p-2.5 rounded-full bg-gradient-to-br from-green-500 to-teal-600 text-white">
                  <Home className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <h3 className="text-base sm:text-lg font-semibold bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-teal-700">
                  {t("matrimonial.register.form.locationInformation", "Location Information")}
                </h3>
              </div>
              
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="flex items-start gap-3 p-3 rounded-lg bg-green-50/40 hover:bg-green-50/80 transition-all duration-300 border border-green-100">
                  <div className="p-2 rounded-full bg-green-100 text-green-600 mt-0.5">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs text-green-700/70 font-medium">{t("matrimonial.register.form.location", "Current Location")}</div>
                    <div className="font-medium">{profile.location || t("common.notProvided", "Not Provided")}</div>
                  </div>
                </div>
                
                {profile.nativePlace && (
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-green-50/40 hover:bg-green-50/80 transition-all duration-300 border border-green-100">
                    <div className="p-2 rounded-full bg-green-100 text-green-600 mt-0.5">
                      <Building className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-xs text-green-700/70 font-medium">{t("matrimonial.register.form.nativePlace", "Native Place")}</div>
                      <div className="font-medium">{profile.nativePlace}</div>
                    </div>
                  </div>
                )}
                
                {profile.mosarPlace && (
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-green-50/40 hover:bg-green-50/80 transition-all duration-300 border border-green-100">
                    <div className="p-2 rounded-full bg-green-100 text-green-600 mt-0.5">
                      <Landmark className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-xs text-green-700/70 font-medium">{t("matrimonial.register.form.mosarPlace", "Mosar Place")}</div>
                      <div className="font-medium">{profile.mosarPlace}</div>
                    </div>
                  </div>
                )}

                {profile.mosarContactName && (
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-green-50/40 hover:bg-green-50/80 transition-all duration-300 border border-green-100">
                    <div className="p-2 rounded-full bg-green-100 text-green-600 mt-0.5">
                      <User2 className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-xs text-green-700/70 font-medium">{t("matrimonial.register.form.mosarContactName", "Mosar Contact Name")}</div>
                      <div className="font-medium">{profile.mosarContactName}</div>
                    </div>
                  </div>
                )}

                {profile.mosarContactNumber && (
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-green-50/40 hover:bg-green-50/80 transition-all duration-300 border border-green-100">
                    <div className="p-2 rounded-full bg-green-100 text-green-600 mt-0.5">
                      <Phone className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-xs text-green-700/70 font-medium">{t("matrimonial.register.form.mosarContactNumber", "Mosar Contact Number")}</div>
                      <div className="font-medium">{profile.mosarContactNumber}</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            {/* About Section - Mobile optimized */}
            <div className="bg-white p-4 sm:p-6 rounded-xl border shadow-md overflow-hidden relative">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 to-violet-600"></div>
              <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-5">
                <div className="p-2 sm:p-2.5 rounded-full bg-gradient-to-br from-purple-500 to-violet-600 text-white">
                  <UserCircle className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <h3 className="text-base sm:text-lg font-semibold bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-violet-700">
                  {t("matrimonial.register.form.about", "About")}
                </h3>
              </div>
              
              <div className="p-3 sm:p-4 bg-purple-50/50 rounded-lg border border-purple-100">
                <p className="text-sm sm:text-base leading-relaxed text-gray-700">{profile.about}</p>
              </div>
            </div>
            
            {/* Partner Expectations */}
            {profile.expectations && (
              <div className="bg-white p-6 rounded-xl border shadow-md overflow-hidden relative">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-500 to-orange-600"></div>
                <div className="flex items-center gap-3 mb-5">
                  <div className="p-2.5 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 text-white">
                    <HelpCircle className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-semibold bg-clip-text text-transparent bg-gradient-to-r from-amber-600 to-orange-700">
                    {t("matrimonial.register.form.expectations", "Partner Preferences")}
                  </h3>
                </div>
                
                <div className="p-4 bg-amber-50/50 rounded-lg border border-amber-100">
                  <p className="leading-relaxed text-gray-700">{profile.expectations}</p>
                </div>
              </div>
            )}
          </TabsContent>



          <TabsContent value="career" className="mt-0 space-y-6">
            {/* Education Information */}
            <div className="bg-white p-6 rounded-xl border shadow-md overflow-hidden relative">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-sky-500 to-cyan-600"></div>
              <div className="flex items-center gap-3 mb-5">
                <div className="p-2.5 rounded-full bg-gradient-to-br from-sky-500 to-cyan-600 text-white">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold bg-clip-text text-transparent bg-gradient-to-r from-sky-600 to-cyan-700">
                  {t("matrimonial.register.form.education", "Education")}
                </h3>
              </div>
              
              <div className="flex items-start gap-3 p-4 rounded-lg bg-sky-50/50 border border-sky-100 hover:bg-sky-50/80 transition-all duration-300">
                <div className="p-2 rounded-full bg-sky-100 text-sky-600 mt-0.5">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-medium text-sky-700">{t("matrimonial.register.form.education", "Educational Background")}</div>
                  <div className="text-gray-700 mt-1">{profile.education}</div>
                </div>
              </div>
            </div>
            
            {/* Career Information */}
            <div className="bg-white p-6 rounded-xl border shadow-md overflow-hidden relative">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-violet-600"></div>
              <div className="flex items-center gap-3 mb-5">
                <div className="p-2.5 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-white">
                  <Briefcase className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-700">
                  {t("matrimonial.profile.tabs.career", "Career")}
                </h3>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-start gap-3 p-4 rounded-lg bg-indigo-50/50 border border-indigo-100 hover:bg-indigo-50/80 transition-all duration-300">
                  <div className="p-2 rounded-full bg-indigo-100 text-indigo-600 mt-0.5">
                    <CaseSensitive className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-indigo-700">{t("matrimonial.register.form.occupation", "Occupation")}</div>
                    <div className="text-gray-700 mt-1">{profile.occupation}</div>
                  </div>
                </div>
                
                {profile.jobDescription && (
                  <div className="flex items-start gap-3 p-4 rounded-lg bg-indigo-50/50 border border-indigo-100 hover:bg-indigo-50/80 transition-all duration-300">
                    <div className="p-2 rounded-full bg-indigo-100 text-indigo-600 mt-0.5">
                      <ScrollText className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-indigo-700">{t("matrimonial.register.form.jobDescription", "Job Description")}</div>
                      <div className="text-gray-700 mt-1">{profile.jobDescription}</div>
                    </div>
                  </div>
                )}
                
                <div className="flex items-start gap-3 p-4 rounded-lg bg-indigo-50/50 border border-indigo-100 hover:bg-indigo-50/80 transition-all duration-300">
                  <div className="p-2 rounded-full bg-indigo-100 text-indigo-600 mt-0.5">
                    <Coins className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-indigo-700">{t("matrimonial.register.form.income", "Annual Income")}</div>
                    <div className="text-gray-700 mt-1">{profile.income}</div>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="family" className="mt-0 space-y-6">
            {/* Parents Information */}
            <div className="bg-white p-6 rounded-xl border shadow-md overflow-hidden relative">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-pink-500 to-rose-600"></div>
              <div className="flex items-center gap-3 mb-5">
                <div className="p-2.5 rounded-full bg-gradient-to-br from-pink-500 to-rose-600 text-white">
                  <Users className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold bg-clip-text text-transparent bg-gradient-to-r from-pink-600 to-rose-700">
                  {t("matrimonial.register.form.familyInformation", "Family")}
                </h3>
              </div>
              
              <div className="grid gap-5 sm:grid-cols-2">
                {profile.fatherName && (
                  <div className="flex items-start gap-3 p-4 rounded-lg bg-pink-50/50 border border-pink-100 hover:bg-pink-50/80 transition-all duration-300">
                    <div className="p-2 rounded-full bg-pink-100 text-pink-600 mt-0.5">
                      <UserCircle className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-pink-700">{t("matrimonial.register.form.fatherName", "Father")}</div>
                      <div className="text-gray-700">{profile.fatherName}</div>
                      {profile.fatherOccupation && (
                        <div className="text-xs text-gray-500 mt-1">
                          {t("matrimonial.profile.occupation", "Occupation")}: {profile.fatherOccupation}
                        </div>
                      )}
                    </div>
                  </div>
                )}
                
                {profile.motherName && (
                  <div className="flex items-start gap-3 p-4 rounded-lg bg-pink-50/50 border border-pink-100 hover:bg-pink-50/80 transition-all duration-300">
                    <div className="p-2 rounded-full bg-pink-100 text-pink-600 mt-0.5">
                      <UserCircle className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-pink-700">{t("matrimonial.register.form.motherName", "Mother")}</div>
                      <div className="text-gray-700">{profile.motherName}</div>
                      {profile.motherOccupation && (
                        <div className="text-xs text-gray-500 mt-1">
                          {t("matrimonial.profile.occupation", "Occupation")}: {profile.motherOccupation}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            {/* Siblings */}
            {profile.siblings && Array.isArray(profile.siblings) && profile.siblings.length > 0 && (
              <div className="bg-white p-6 rounded-xl border shadow-md overflow-hidden relative">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-rose-500 to-pink-600"></div>
                <div className="flex items-center gap-3 mb-5">
                  <div className="p-2.5 rounded-full bg-gradient-to-br from-rose-500 to-pink-600 text-white">
                    <Users className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-semibold bg-clip-text text-transparent bg-gradient-to-r from-rose-600 to-pink-700">
                    {t("matrimonial.register.form.siblings", "Siblings")} ({profile.siblings.length})
                  </h3>
                </div>
                
                <div className="space-y-4">
                  {(profile.siblings as Sibling[]).map((sibling, index) => (
                    <div key={index} className="flex items-start gap-3 p-4 rounded-lg bg-rose-50/50 border border-rose-100 hover:bg-rose-50/80 transition-all duration-300">
                      <div className="p-2 rounded-full bg-rose-100 text-rose-600 mt-0.5">
                        <SquareUser className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="font-medium text-gray-800">
                          {sibling.name}
                        </div>
                        <div className="text-sm text-gray-700">
                          {t("matrimonial.profile.maritalStatus", "Marital Status")}: {sibling.isMarried ? 
                            t("matrimonial.profile.married", "Married") : 
                            t("matrimonial.profile.unmarried", "Unmarried")}
                        </div>
                        {sibling.occupation && (
                          <div className="text-xs text-gray-500 mt-1">
                            {t("matrimonial.profile.occupation", "Occupation")}: {sibling.occupation}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="contact" className="mt-0 space-y-6">
            <div className="bg-white p-4 sm:p-6 rounded-xl border shadow-md overflow-hidden relative">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-teal-600"></div>
              <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-5">
                <div className="p-2 sm:p-2.5 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
                  <Phone className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <h3 className="text-base sm:text-lg font-semibold bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-teal-700">
                  {t("matrimonial.register.form.contactInformation", "Contact Information")}
                </h3>
              </div>
              
              <div className="space-y-5">
                <div className="flex items-center gap-3 p-4 rounded-lg bg-emerald-50/50 border border-emerald-100 hover:bg-emerald-50/80 transition-all duration-300">
                  <div className="p-2 rounded-full bg-emerald-100 text-emerald-600">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-emerald-700">{t("matrimonial.register.form.contact", "Phone Number")}</div>
                    <div className="font-mono text-gray-700">{profile.contact}</div>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 p-4 rounded-lg bg-emerald-50/50 border border-emerald-100 hover:bg-emerald-50/80 transition-all duration-300">
                  <div className="p-2 rounded-full bg-emerald-100 text-emerald-600">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-emerald-700">{t("matrimonial.register.form.email", "Email Address")}</div>
                    <div className="font-mono text-gray-700">{profile.email}</div>
                  </div>
                </div>
                
                <div className="mt-5 sm:mt-6 flex flex-col sm:flex-row gap-3 sm:justify-center">
                  <Button className="w-full sm:w-auto bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white border-0 gap-2 px-4 py-2.5 sm:px-5 sm:py-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 active:scale-95 touch-manipulation">
                    <Phone className="h-4 w-4 sm:h-5 sm:w-5" />
                    <span className="font-medium text-sm sm:text-base">{t("matrimonial.profile.contactViaPhone", "Contact via Phone")}</span>
                  </Button>
                  <Button className="w-full sm:w-auto bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white border-0 gap-2 px-4 py-2.5 sm:px-5 sm:py-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 active:scale-95 touch-manipulation">
                    <Mail className="h-4 w-4 sm:h-5 sm:w-5" />
                    <span className="font-medium text-sm sm:text-base">{t("matrimonial.profile.contactViaEmail", "Contact via Email")}</span>
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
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