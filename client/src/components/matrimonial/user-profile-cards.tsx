import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { calculateAge } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { Avatar } from "@/components/ui/avatar";
import { User, Pencil, Eye, CheckCircle2, BadgeIndianRupee, ArrowRight } from "lucide-react";
import ProfileDetailsModal from "./profile-details-modal";
import ProfileEditModal from "./profile-edit-modal";
import { DynamicQRCode } from "./dynamic-qr-code";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { type MatrimonialProfile } from "@shared/schema";
import { queryClient } from "@/lib/queryClient";
import { Card } from "@/components/ui/card";

export function UserProfileCards() {
  const { t } = useTranslation(['matrimonial', 'common']);
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [selectedProfile, setSelectedProfile] = useState<MatrimonialProfile | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingProfile, setEditingProfile] = useState<MatrimonialProfile | null>(null);
  const [updatedProfileId, setUpdatedProfileId] = useState<number | null>(null);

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
          {t('matrimonial:noProfilesYet', 'No Profiles Yet')}
        </h3>
        <p className="text-gray-500 mb-4">
          {t('matrimonial:createYourFirstProfile', 'You have not created a matrimonial profile yet. Fill out the form to create your profile.')}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Status notification for pending profiles */}
      {userProfiles.some((profile: MatrimonialProfile) => 
        profile.status !== 'approved' || 
        (profile.paymentStatus !== 'paid' && profile.paymentStatus !== 'verified')
      ) && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-amber-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-amber-800">{t('matrimonial:profilePendingTitle', 'Profile Awaiting Approval')}</h3>
              <div className="mt-2 text-sm text-amber-700">
                <p>{t('matrimonial:profilePendingDesc', 'Your profile is pending admin approval. If you have not completed the payment yet, please do so to activate your profile.')}</p>
                
                <div className="mt-3 p-3 bg-white rounded-md border border-amber-100 shadow-sm">
                  <div className="font-semibold mb-2 text-amber-900">{t('matrimonial:contactsForPayment', 'Contact for Payment Verification:')}</div>
                  <div className="space-y-1.5">
                    <p>
                      <span className="font-medium text-amber-800">Hitesh Bhai:</span>{" "}
                      <a href="tel:9429427319" className="text-blue-600 hover:underline">9429427319</a>
                    </p>
                    <p>
                      <span className="font-medium text-amber-800">Manish Bhai:</span>{" "}
                      <a href="tel:9998946476" className="text-blue-600 hover:underline">9998946476</a>
                    </p>
                    <p>
                      <span className="font-medium text-amber-800">Manu Bhai:</span>{" "}
                      <a href="tel:9662054493" className="text-blue-600 hover:underline">9662054493</a>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Find first pending payment profile for QR code section */}
      {userProfiles.find((profile: MatrimonialProfile) => profile.paymentStatus === 'pending') && (
        <Card className="mb-6 border-2 border-purple-200 overflow-hidden shadow-md">
          <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-white/20 rounded-full p-2">
                  <BadgeIndianRupee className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold">{t('matrimonial:completePayment', 'Complete Your Payment')}</h3>
                  <p className="text-purple-100">{t('matrimonial:paymentInstructions', 'Complete the payment to activate your profile')}</p>
                </div>
              </div>
              <div className="hidden sm:flex items-center gap-2 bg-white/10 rounded-lg py-2 px-3">
                <span className="text-sm font-medium">{t('common:activate', 'Activate now')}</span>
                <ArrowRight className="h-4 w-4" />
              </div>
            </div>
            
            {/* Display profile ID prominently */}
            <div className="mt-4 bg-white/20 p-3 rounded-lg text-center">
              <div className="text-xs uppercase text-purple-100">{t('matrimonial:profileID', 'Your Profile ID')}</div>
              <div className="text-3xl font-extrabold text-white tracking-wider">
                {userProfiles.find((p: MatrimonialProfile) => p.paymentStatus === 'pending')?.uniqueId}
              </div>
              <div className="text-sm text-purple-100 mt-1">{t('matrimonial:referenceID', 'Reference this ID when sharing payment screenshots')}</div>
            </div>
          </div>
          
          <div className="p-5">
            <div className="flex flex-col md:flex-row gap-6">
              {/* QR Code section */}
              <div className="md:w-1/2">
                <div className="text-center">
                  <h4 className="font-medium text-lg text-gray-800 mb-3">{t('matrimonial:scanQRCode', 'Scan QR Code to Pay')}</h4>
                  <DynamicQRCode 
                    pendingProfile={userProfiles.find((p: MatrimonialProfile) => p.paymentStatus === 'pending')}
                  />
                </div>
              </div>
              
              {/* Instructions section */}
              <div className="md:w-1/2">
                <h4 className="font-medium text-lg text-gray-800 mb-3">{t('matrimonial:howToCompletePayment', 'How to Complete Payment')}</h4>
                <ol className="space-y-3 list-decimal pl-5 text-gray-700">
                  <li>{t('matrimonial:openUPIApp', 'Open any UPI app (Google Pay, PhonePe, Paytm)')}</li>
                  <li>{t('matrimonial:scanQRCodeUsingApp', 'Scan the QR code using your payment app')}</li>
                  <li>{t('matrimonial:paymentInstructions', 'Complete the payment to activate your profile')}</li>
                  <li>
                    {t('matrimonial:shareScreenshot', 'After payment, share screenshot with your Profile ID to:')}
                    <div className="mt-2 pl-2 border-l-2 border-purple-300 space-y-1">
                      <p><span className="font-medium">Hitesh Bhai:</span> <a href="tel:9429427319" className="text-blue-600 hover:underline">9429427319</a></p>
                      <p><span className="font-medium">Manish Bhai:</span> <a href="tel:9998946476" className="text-blue-600 hover:underline">9998946476</a></p>
                      <p><span className="font-medium">Manu Bhai:</span> <a href="tel:9662054493" className="text-blue-600 hover:underline">9662054493</a></p>
                    </div>
                  </li>
                </ol>
              </div>
            </div>
          </div>
        </Card>
      )}
      
      <div className="grid gap-4">
        {userProfiles.map((profile: MatrimonialProfile) => (
          <div
            key={profile.id}
            className={`group relative overflow-hidden bg-white rounded-lg shadow-md hover:shadow-lg border transition-all duration-300 p-4 
              ${updatedProfileId === profile.id ? 'border-green-400 shadow-green-100' : 'border-gray-200'}`}
          >
            <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-indigo-500 to-purple-600 transform origin-left transition-transform duration-500"></div>
            
            {/* Success indicator */}
            {updatedProfileId === profile.id && (
              <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center z-10 pointer-events-none">
                <div className="relative">
                  {/* Success badge */}
                  <div className="absolute -top-14 -right-14 bg-green-500 text-white rounded-full p-3 shadow-lg animate-bounce">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  
                  {/* Success message banner */}
                  <div className="bg-green-50 border border-green-200 rounded-lg py-3 px-4 shadow-md animate-fadeIn flex items-center gap-3 max-w-sm">
                    <div className="flex-shrink-0 w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle2 className="h-7 w-7 text-green-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-green-800">{t("matrimonial:profileUpdated", "Profile Updated!")}</h4>
                      <p className="text-sm text-green-700">{t("matrimonial:profileUpdateSuccess", "Your changes have been saved successfully")}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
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
                <div className="flex items-center gap-2 mb-1">
                  <button
                    className={`font-semibold text-base sm:text-lg bg-clip-text text-transparent bg-gradient-to-r ${colorSet.from} ${colorSet.to}
                      group-hover:underline transition-all duration-300 line-clamp-1`}
                    onClick={() => handleProfileSelect(profile)}
                    aria-label={`View ${profile.name}'s profile`}
                  >
                    {profile.name}
                  </button>
                  <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-700 rounded-full font-mono font-medium border">
                    {profile.uniqueId}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-1">
                  <span className={`text-xs sm:text-sm px-2 py-0.5 rounded-full ${colorSet.bg} ${colorSet.text} font-medium`}>
                    {calculateAge(new Date(profile.birthDate))} {t("matrimonial:years", "years")}
                  </span>
                  <span className={`text-xs sm:text-sm px-2 py-0.5 rounded-full ${colorSet.bg} ${colorSet.text} font-medium`}>
                    {profile.maritalStatus}
                  </span>
                  
                  {/* Profile status badge */}
                  {profile.status && (
                    <span className={`text-xs sm:text-sm px-2 py-0.5 rounded-full font-medium ml-1 
                      ${profile.status === 'approved' ? 'bg-green-100 text-green-700' : 
                        profile.status === 'pending' ? 'bg-amber-100 text-amber-700' : 
                        'bg-red-100 text-red-700'}`}>
                      {profile.status === 'approved' ? t('matrimonial:approved', 'Approved') : 
                        profile.status === 'pending' ? t('matrimonial:pending', 'Pending') : 
                        t('matrimonial:rejected', 'Rejected')}
                    </span>
                  )}
                  
                  {/* Payment status badge */}
                  {profile.paymentStatus && (
                    <span className={`text-xs sm:text-sm px-2 py-0.5 rounded-full font-medium ml-1 
                      ${profile.paymentStatus === 'verified' ? 'bg-emerald-100 text-emerald-700' : 
                        profile.paymentStatus === 'paid' ? 'bg-blue-100 text-blue-700' : 
                        'bg-gray-100 text-gray-700'}`}>
                      {profile.paymentStatus === 'verified' ? t('matrimonial:verified', 'Verified') : 
                        profile.paymentStatus === 'paid' ? t('matrimonial:paid', 'Paid') : 
                        t('matrimonial:unpaid', 'Unpaid')}
                    </span>
                  )}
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
                <div className="text-xs text-gray-500 mb-0.5">{t("matrimonial:education", "Education")}</div>
                <div className="font-medium text-sm sm:text-base line-clamp-1">{profile.education}</div>
              </div>
              <div className="bg-gray-50 p-2 sm:p-3 rounded-md">
                <div className="text-xs text-gray-500 mb-0.5">{t("matrimonial:occupation", "Occupation")}</div>
                <div className="font-medium text-sm sm:text-base line-clamp-1">{profile.occupation}</div>
              </div>
              <div className="bg-gray-50 p-2 sm:p-3 rounded-md col-span-2">
                <div className="text-xs text-gray-500 mb-0.5">{t("matrimonial:location", "Location")}</div>
                <div className="font-medium text-sm sm:text-base line-clamp-1">
                  {profile.location || t("common.notProvided", "Not Provided")}
                </div>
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
            
            // Show success animation on the card
            if (editingProfile) {
              setUpdatedProfileId(editingProfile.id);
              
              // Auto-clear the success state after 5 seconds
              setTimeout(() => {
                setUpdatedProfileId(null);
              }, 5000);
            }
          }}
        />
      )}
    </div>
  );
}

export default UserProfileCards;