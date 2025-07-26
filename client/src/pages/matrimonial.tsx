import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { Alert, AlertDescription } from "@/components/ui/alert"; 
import type { SearchMatrimonialProfile } from "@shared/schema";
import MatrimonialSearchForm from "@/components/matrimonial/search-form";
import MatrimonialProfileList from "@/components/matrimonial/profile-list";
import RegistrationForm from "@/components/matrimonial/registration-form";
import GujaratiRegistrationForm from "@/components/matrimonial/gujarati-registration-form";
import UserProfileCards from "@/components/matrimonial/user-profile-cards";
import TabbedEditForm from "@/components/matrimonial/tabbed-edit-form";
import { PaymentInstructions } from "@/components/matrimonial/payment-instructions";
import { PaymentQRCode } from "@/components/matrimonial/payment-qr-code";
import { useAuth } from "@/hooks/use-auth";
import { Search, UserPlus, Edit } from "lucide-react";
import { queryClient } from "@/lib/queryClient";
import UserAccountabilityModal from "@/components/matrimonial/user-accountability-modal";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

// This component will check if the user has profiles and render the appropriate content
function UserProfilesOrRegistration() {
  const { t } = useTranslation('matrimonial');
  const { user } = useAuth();
  const [hasProfiles, setHasProfiles] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [profiles, setProfiles] = useState<any[]>([]);

  useEffect(() => {
    // Fetch user's matrimonial profiles
    const fetchUserProfiles = async () => {
      try {
        setIsLoading(true);
        if (!user?.id) {
          setIsLoading(false);
          return;
        }

        const response = await fetch(`/api/matrimonial/profiles/user`);
        if (!response.ok) {
          throw new Error('Failed to fetch user profiles');
        }

        const data = await response.json();
        setProfiles(data);
        setHasProfiles(data && data.length > 0);
      } catch (error) {
        console.error("Error fetching user profiles:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserProfiles();
  }, [user]);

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

  // If user has profiles, show them along with payment info
  if (hasProfiles) {
    // Find the first profile with pending payment status
    const pendingProfile = profiles.find(profile => profile.payment_status === 'pending');
    
    return (
      <div className="space-y-8">
        <UserProfileCards />
        
        {/* Show payment instructions for profiles with pending payment */}
        {pendingProfile && (
          <div className="mt-8 border-t border-gray-200 pt-8">
            <h2 className="text-2xl font-bold mb-4">તમારી ચુકવણી પૂર્ણ કરો</h2>
            <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-lg p-4 mb-6">
              <p className="text-purple-800">ચુકવણી દ્વારા તમારી પ્રોફાઇલ સક્રિય કરવા માટે નીચેની સૂચનાઓનું પાલન કરો:</p>
              
              {/* Display profile ID prominently */}
              <div className="mt-4 text-center bg-indigo-100 p-3 rounded-lg border border-indigo-200">
                <div className="text-sm uppercase text-indigo-700 font-medium">તમારો પ્રોફાઇલ ID</div>
                <div className="text-3xl font-extrabold text-indigo-800 tracking-wider mt-1">
                  {pendingProfile.uniqueId}
                </div>
                <div className="text-xs text-indigo-600 mt-1">પેમેન્ટ સ્ક્રીનશોટ મોકલતી વખતે આ ID નો ઉલ્લેખ કરો</div>
              </div>
            </div>
            
            {/* Show full payment QR code and instructions */}
            <PaymentQRCode profileId={pendingProfile.id} />
          </div>
        )}
      </div>
    );
  }

  // Otherwise show the Gujarati registration form
  return <GujaratiRegistrationForm />;
}

export default function Matrimonial() {
  const [searchCriteria, setSearchCriteria] = useState<SearchMatrimonialProfile>({});
  const { t } = useTranslation('matrimonial');
  const [location] = useLocation();
  const [activeTab, setActiveTab] = useState<string>("search");
  const { isMatrimonialUser, isAdmin, isRegularUser, user } = useAuth();
  const [hasApprovedProfile, setHasApprovedProfile] = useState(false);
  const [showAccountabilityModal, setShowAccountabilityModal] = useState(false);
  const [hasAcknowledgedThisSession, setHasAcknowledgedThisSession] = useState(false);
  const [userHasProfiles, setUserHasProfiles] = useState(false);

  // Check if user has approved matrimonial profiles
  useEffect(() => {
    const checkApprovedProfile = async () => {
      if (!user?.id) return;
      
      try {
        const response = await fetch('/api/matrimonial/profiles/user');
        if (response.ok) {
          const profiles = await response.json();
          const hasApproved = profiles.some((profile: any) => 
            profile.status === 'approved' && 
            (profile.paymentStatus === 'paid' || profile.paymentStatus === 'verified')
          );
          setHasApprovedProfile(hasApproved);
          setUserHasProfiles(profiles && profiles.length > 0);
        }
      } catch (error) {
        console.error('Failed to check approved profiles:', error);
      }
    };

    checkApprovedProfile();
  }, [user]);

  // Show accountability modal for ALL users when accessing matrimonial features
  useEffect(() => {
    console.log("Matrimonial Page: Checking accountability for user:", user);
    console.log("Matrimonial Page: hasAcknowledgedThisSession:", hasAcknowledgedThisSession);
    
    // Show modal for ALL users when they access matrimonial section, but only once per session
    if (user && !showAccountabilityModal && !hasAcknowledgedThisSession) {
      console.log("Matrimonial Page: Showing accountability modal for user:", user.username);
      setShowAccountabilityModal(true);
    }
  }, [user]);

  // Handle accountability acceptance
  const accountabilityMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/user/acknowledge-accountability");
      if (!res.ok) {
        throw new Error("Failed to acknowledge accountability");
      }
      return res.json();
    },
    onSuccess: (updatedUser) => {
      console.log("Accountability acknowledged successfully:", updatedUser);
      queryClient.setQueryData(["/api/user"], updatedUser);
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      setShowAccountabilityModal(false);
    },
  });

  const handleAccountabilityAccept = () => {
    console.log("Handling accountability accept - setting session flag and closing modal");
    setHasAcknowledgedThisSession(true);
    setShowAccountabilityModal(false);
    // We don't need to call the mutation since we want to show it every time
  };

  // User with approved profile, matrimonial role, or admin can access search
  // Regular users without approved profiles can only access registration
  const hasSearchAccess = isMatrimonialUser() || isAdmin() || hasApprovedProfile;
  const registerOnly = isRegularUser() && !isMatrimonialUser() && !isAdmin() && !hasApprovedProfile;
  


  useEffect(() => {
    // If user only has access to register tab, set it active automatically
    if (registerOnly) {
      setActiveTab("register");
    } else if (userHasProfiles && hasSearchAccess) {
      // If user has profiles and search access, default to search tab
      setActiveTab("search");
    } else if (userHasProfiles) {
      // If user has profiles but no search access, default to myprofile tab
      setActiveTab("myprofile");
    }
  }, [registerOnly, userHasProfiles, hasSearchAccess]);

  const handleSearch = (criteria: SearchMatrimonialProfile) => {
    setSearchCriteria(criteria);
  };

  return (
    <div className="max-w-4xl mx-auto px-4">
      <h1 className="text-3xl font-bold mb-8">મેટ્રિમોનિયલ</h1>

      {registerOnly && (
        <Alert className="mb-6">
          <AlertDescription>
            {hasApprovedProfile 
              ? "તમારી પ્રોફાઇલ એપ્રુવ છે. હવે તમે બીજી પ્રોફાઇલ શોધી શકો છો."
              : "તમે હાલમાં ફક્ત રજીસ્ટર અને એક પ્રોફાઇલ જોઈ શકો છો. શોધ માટે પેમેન્ટ પૂર્ણ કરો."
            }
          </AlertDescription>
        </Alert>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className={`grid w-full ${
          hasSearchAccess && userHasProfiles ? 'grid-cols-3' : 
          hasSearchAccess ? 'grid-cols-2' : 
          'grid-cols-1'
        } mb-4 p-1 bg-gradient-to-r from-blue-50 via-purple-50 to-pink-50 rounded-lg shadow-sm`}>
          {hasSearchAccess && (
            <TabsTrigger 
              value="search"
              className="flex gap-1.5 items-center justify-center relative overflow-hidden transition-all duration-300 hover:shadow-md data-[state=active]:bg-gradient-to-br data-[state=active]:from-blue-500 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg"
            >
              <Search className="h-4 w-4 transition-transform duration-300 group-hover:scale-110 mr-1.5" />
              શોધ
            </TabsTrigger>
          )}
          {/* Show My Profile tab for users who have existing profiles */}
          {userHasProfiles && (
            <TabsTrigger 
              value="myprofile"
              className="flex gap-1.5 items-center justify-center relative overflow-hidden transition-all duration-300 hover:shadow-md data-[state=active]:bg-gradient-to-br data-[state=active]:from-green-500 data-[state=active]:to-emerald-600 data-[state=active]:text-white data-[state=active]:shadow-lg"
            >
              <Edit className="h-4 w-4 transition-transform duration-300 group-hover:scale-110 mr-1.5" />
              મારી પ્રોફાઇલ
            </TabsTrigger>
          )}
          {/* Only show register tab for non-matrimonial users or users without profiles */}
          {(!isMatrimonialUser() || !userHasProfiles) && (
            <TabsTrigger 
              value="register"
              className="flex gap-1.5 items-center justify-center relative overflow-hidden transition-all duration-300 hover:shadow-md data-[state=active]:bg-gradient-to-br data-[state=active]:from-indigo-500 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-lg"
            >
              <UserPlus className="h-4 w-4 transition-transform duration-300 group-hover:scale-110 mr-1.5" />
              રજીસ્ટર
            </TabsTrigger>
          )}
        </TabsList>

        {hasSearchAccess && (
          <TabsContent value="search" className="space-y-6">
            <MatrimonialSearchForm onSearch={handleSearch} />
            <MatrimonialProfileList searchCriteria={searchCriteria} />
          </TabsContent>
        )}

        {userHasProfiles && (
          <TabsContent value="myprofile" className="space-y-6">
            <UserProfileCards />
          </TabsContent>
        )}

        <TabsContent value="register">
          <UserProfilesOrRegistration />
        </TabsContent>
      </Tabs>
      
      <UserAccountabilityModal
        open={showAccountabilityModal}
        onOpenChange={setShowAccountabilityModal}
        onAccept={handleAccountabilityAccept}
      />
    </div>
  );
}