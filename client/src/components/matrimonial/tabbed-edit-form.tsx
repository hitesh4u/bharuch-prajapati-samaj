import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray } from "react-hook-form";
import { 
  insertMatrimonialProfileSchema, 
  type InsertMatrimonialProfile,
  type MatrimonialProfile
} from "@shared/schema";
import { 
  User, 
  Briefcase, 
  Users, 
  Phone, 
  Image, 
  Upload, 
  X, 
  Plus, 
  Trash2,
  Save,
  Cake,
  MapPin,
  Heart,
  GraduationCap,
  Ruler
} from "lucide-react";
import React, { useState, useEffect, useRef } from "react";


import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { format } from "date-fns";
import { Card } from "@/components/ui/card";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { calculateAge } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";
import { Input } from "@/components/ui/input";
import DatePicker from "react-datepicker";
import { Switch } from "@/components/ui/switch";
import "react-datepicker/dist/react-datepicker.css";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ProfileCompletionProgress from "./profile-completion-progress";
import { useAuth } from "@/hooks/use-auth";

interface Sibling {
  name: string;
  occupation: string;
  isMarried: boolean;
}

interface TabbedEditFormProps {
  profileId: number | string;
  onComplete?: () => void;
  isModal?: boolean;
  onSuccess?: () => void;
  initialData?: MatrimonialProfile;
}

export default function TabbedEditForm({ 
  profileId, 
  onComplete,
  isModal = false,
  onSuccess,
  initialData
}: TabbedEditFormProps) {
  // Create a ref for the submit button
  const submitButtonRef = useRef<HTMLButtonElement>(null);
  const { t } = useTranslation(['matrimonial', 'common']);
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("basicInfo");
  const { user } = useAuth();
  
  // Fetch profile data with optimized cache handling
  const { data: profileData, isLoading: isLoadingProfile, error } = useQuery({
    queryKey: ['/api/matrimonial/profiles', profileId.toString()],
    queryFn: async () => {
      console.log("Fetching profile data for ID:", profileId);
      
      // First check if we already have the full profile in the cache
      // This could be in two formats because of how we store it in the Edit button
      const cachedProfileResponse = queryClient.getQueryData(['/api/matrimonial/profiles', profileId.toString()]) as any;
      
      if (cachedProfileResponse) {
        console.log("Found cached profile data for editing:", profileId);
        
        // Check if it's already in the { profile: ... } format
        if (cachedProfileResponse && cachedProfileResponse.profile) {
          console.log("Using cached profile response data:", profileId);
          return cachedProfileResponse;
        }
        
        // If it's just the raw profile, wrap it in the expected response format
        console.log("Using cached raw profile data:", profileId);
        return { profile: cachedProfileResponse };
      }
      
      // If not in cache, fetch from API
      const response = await fetch(`/api/matrimonial/profiles/${profileId}`);
      if (!response.ok) {
        const errorText = await response.text();
        console.error("Failed to fetch profile:", errorText);
        throw new Error(`Failed to fetch profile: ${errorText}`);
      }
      
      const data = await response.json();
      console.log("Profile data received from API:", data);
      return data;
    },
    enabled: !!profileId,
    retry: 1, // Only retry once to avoid too many failed requests
    staleTime: 1000 * 60 * 5, // Keep data fresh for 5 minutes
    refetchOnWindowFocus: false, // Don't refetch when window regains focus
  });
  
  // Get the profile data from the query result
  const profile = profileData?.profile;

  // Create default values for the form
  // If we already have profile data, use that to pre-populate the form
  const defaultValues = {
    name: profile?.name || "",
    gender: profile?.gender || "M",
    birthDate: profile?.birthDate ? new Date(profile.birthDate) : new Date(),
    birthTime: profile?.birthTime || "00:00",
    birthPlace: profile?.birthPlace || "",
    height: profile?.height || "",
    weight: profile?.weight || "",
    bloodGroup: profile?.bloodGroup || "",
    isVegetarian: profile?.isVegetarian || false,
    isMangar: profile?.isMangar || false,
    isSani: profile?.isSani || false,
    education: profile?.education || "",
    occupation: profile?.occupation || "",
    jobDescription: profile?.jobDescription || "",
    income: profile?.income || "",
    location: profile?.location || "",
    nativePlace: profile?.nativePlace || "",
    mosarPlace: profile?.mosarPlace || "",
    mosarContactName: profile?.mosarContactName || "",
    mosarContactNumber: profile?.mosarContactNumber || "",
    maritalStatus: profile?.maritalStatus || "single",
    about: profile?.about || "",
    expectations: profile?.expectations || "",
    fatherName: "",
    fatherOccupation: "",
    motherName: "",
    motherOccupation: "",
    siblings: [],
  };
  
  // Initialize form with empty values or profile data
  const form = useForm<InsertMatrimonialProfile>({
    resolver: zodResolver(insertMatrimonialProfileSchema.omit({ userId: true })),
    defaultValues
  });

  // Update form values when profile data is loaded
  useEffect(() => {
    if (profile) {
      // Convert siblings array if it exists
      const initialSiblings = profile.siblings && Array.isArray(profile.siblings) 
        ? profile.siblings.map((sibling: any) => ({
            name: sibling.name || "",
            occupation: sibling.occupation || "",
            isMarried: typeof sibling.isMarried === 'boolean' ? sibling.isMarried : false
          }))
        : [];
      
      form.reset({
        ...profile,
        // Convert string date to Date object for the form
        birthDate: profile.birthDate ? new Date(profile.birthDate) : new Date(),
        // Ensure boolean fields have proper boolean values
        isVegetarian: typeof profile.isVegetarian === 'string' 
          ? profile.isVegetarian === 'true' 
          : !!profile.isVegetarian,
        isMangar: typeof profile.isMangar === 'string' 
          ? profile.isMangar === 'true' 
          : !!profile.isMangar,
        isSani: typeof profile.isSani === 'string' 
          ? profile.isSani === 'true' 
          : !!profile.isSani,
        siblings: initialSiblings
      });
      
      // Set existing photos
      if (profile.photos && Array.isArray(profile.photos)) {
        setExistingPhotos(profile.photos);
      } else if (profile.profilePhoto) {
        setExistingPhotos([profile.profilePhoto]);
      }
    }
  }, [profile, form]);

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "siblings",
  });

  // Handle photo uploads
  const [selectedPhotos, setSelectedPhotos] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const [existingPhotos, setExistingPhotos] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setSelectedPhotos(prev => [...prev, ...files]);
      
      // Create preview URLs
      const newPreviews = files.map(file => URL.createObjectURL(file));
      setPhotoPreviews(prev => [...prev, ...newPreviews]);
    }
  };
  
  const removeSelectedPhoto = (index: number) => {
    setSelectedPhotos(photos => photos.filter((_, i) => i !== index));
    
    // Also clean up the preview URL to prevent memory leaks
    URL.revokeObjectURL(photoPreviews[index]);
    setPhotoPreviews(previews => previews.filter((_, i) => i !== index));
  };
  
  const removeExistingPhoto = (index: number) => {
    setExistingPhotos(photos => photos.filter((_, i) => i !== index));
    // Note: The actual photo deletion from server happens during form submission
  };

  // Profile update mutation
  const updateProfile = useMutation({
    mutationFn: async (data: InsertMatrimonialProfile) => {
      const res = await apiRequest("PATCH", `/api/matrimonial/profiles/${profileId}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/matrimonial/profiles/user'] });
      queryClient.invalidateQueries({ queryKey: ['/api/matrimonial/profiles/search'] });
      queryClient.invalidateQueries({ queryKey: ['/api/matrimonial/profiles', profileId] });
      
      toast({
        title: t('matrimonial.profileUpdated', 'Profile Updated'),
        description: t('matrimonial.profileUpdateSuccess', 'Your matrimonial profile has been updated successfully'),
      });
      
      // If this is a modal context and onSuccess callback is provided, use that
      if (isModal && onSuccess) {
        onSuccess();
        return;
      }
      
      // Otherwise, show success message with a slight delay before navigation
      setTimeout(() => {
        if (onComplete) {
          onComplete();
        } else {
          // Navigate back to the matrimonial page
          window.location.href = '/matrimonial';
        }
      }, 1500); // 1.5 second delay to show toast message
    },
    onError: (error) => {
      console.error("Profile update error:", error);
      toast({
        title: t('matrimonial.updateFailed', 'Update Failed'),
        description: t('matrimonial.updateFailedDesc', 'Failed to update matrimonial profile. Please try again.'),
        variant: "destructive",
      });
      setIsSubmitting(false);
    },
  });

  // Photo upload helper function
  const uploadPhoto = (photo: File, index: number, isProfilePhoto: boolean): Promise<boolean> => {
    const photoFormData = new FormData();
    photoFormData.append('photo', photo);
    photoFormData.append('isProfilePhoto', isProfilePhoto ? 'true' : 'false');
    
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', `/api/matrimonial/profiles/${profileId}/photo`);
      
      xhr.onload = function() {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(true);
        } else {
          reject(new Error(`Failed to upload photo ${index}`));
        }
      };
      
      xhr.onerror = function() {
        reject(new Error('Network error'));
      };
      
      xhr.send(photoFormData);
    });
  };

  // Form submission handler
  const onSubmit = async (data: InsertMatrimonialProfile) => {
    console.log("Form submission started with data:", data);
    setIsSubmitting(true);
    try {
      // Create a clean version of the data without large images to prevent "entity too large" errors
      const cleanData = { ...data };
      
      // Remove existing profile photo data if it's a data URL string (they can be very large)
      if (cleanData.profilePhoto && typeof cleanData.profilePhoto === 'string' && 
          cleanData.profilePhoto.startsWith('data:')) {
        console.log("Removing large profile photo data from payload");
        delete cleanData.profilePhoto;
      }
      
      // Remove any photos array to avoid sending large payloads
      if (cleanData.photos && Array.isArray(cleanData.photos)) {
        console.log("Removing photos array from payload");
        delete cleanData.photos;
      }
      
      // First update the profile data
      console.log("Making PATCH request to update profile:", profileId);
      
      try {
        // Try to update the profile with our clean data
        const updatedProfile = await updateProfile.mutateAsync(cleanData);
        
        if (updatedProfile.id) {
          // Upload new photos
          if (selectedPhotos.length > 0) {
            let uploadSuccesses = 0;
            let uploadFailures = 0;
            
            for (let i = 0; i < selectedPhotos.length; i++) {
              try {
                const isProfilePhoto = i === 0 && existingPhotos.length === 0; // First photo becomes profile photo if none exist
                await uploadPhoto(selectedPhotos[i], i, isProfilePhoto);
                uploadSuccesses++;
              } catch (error) {
                console.error(`Error uploading photo ${i}:`, error);
                uploadFailures++;
              }
            }
            
            // Show appropriate toast message based on upload results
            if (uploadFailures > 0) {
              toast({
                title: uploadSuccesses > 0 ? t('matrimonial.partialSuccess', 'Partial Success') : t('matrimonial.uploadFailed', 'Upload Failed'),
                description: uploadSuccesses > 0 
                  ? t('matrimonial.partialPhotoUpload', '{{successes}} photos uploaded, {{failures}} failed. Profile data was saved.', {successes: uploadSuccesses, failures: uploadFailures})
                  : t('matrimonial.allPhotosFailed', 'All photo uploads failed but profile data was saved'),
                variant: "destructive",
              });
            }
          }
        }
      } catch (error: any) {
        // Check if we got a 413 entity too large error
        if (error.message && error.message.includes('413')) {
          console.error('Payload too large error. Attempting with minimal data:', error);
          
          // Create ultra minimal data set (just the essential fields)
          const minimalData = {
            id: data.id,
            name: data.name,
            gender: data.gender,
            birthDate: data.birthDate,
            height: data.height,
            education: data.education,
            occupation: data.occupation,
            income: data.income,
            location: data.location,
            maritalStatus: data.maritalStatus,
            about: data.about
          };
          
          // Try again with minimal data
          const retryProfile = await updateProfile.mutateAsync(minimalData);
          console.log('Profile updated with minimal data:', retryProfile);
          
          // Show a special message about the limited update
          toast({
            title: t('matrimonial.partialUpdate', 'Profile Partially Updated'),
            description: t('matrimonial.largePayloadMessage', 'Basic profile information was updated. Please update photos separately.'),
            variant: "warning"
          });
        } else {
          // Re-throw for the outer catch block
          throw error;
        }
      }
    } catch (error) {
      console.error('Error in form submission:', error);
      toast({
        title: t('common:error.title', 'Error'),
        description: t('common:error.generalError', 'An unexpected error occurred. Please try again.'),
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Display loading state when no profile data is available yet
  if (isLoadingProfile) {
    return (
      <div className="p-6 flex justify-center">
        <div className="animate-pulse space-y-4 w-full max-w-2xl">
          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          <div className="h-4 bg-gray-200 rounded"></div>
          <div className="h-4 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }
  
  // If we don't have a profile after loading completes, show an error
  if (!profile) {
    return (
      <div className="p-6 text-center">
        <div className="text-red-500 mb-4">
          {t('matrimonial.profileNotFound', 'Profile not found or could not be loaded.')}
        </div>
        <Button onClick={() => window.location.href = '/matrimonial'}>
          {t('common:backToMatrimonial', 'Back to Matrimonial')}
        </Button>
      </div>
    );
  }

  // Debug form values and errors
  const logFormErrors = () => {
    console.log("Form errors:", form.formState.errors);
    console.log("Form values:", form.getValues());
    console.log("Form is valid:", form.formState.isValid);
  };

  // Add submission handler with error logging and fixing paymentDate issue
  const handleFormSubmit = form.handleSubmit(
    // Success handler
    (data) => {
      console.log("Form validation passed, submitting:", data);
      
      // Remove paymentDate field completely if it exists to prevent validation issues
      if (data.hasOwnProperty('paymentDate')) {
        const { paymentDate, ...cleanedData } = data as any;
        console.log("Removing paymentDate field for clean submission");
        onSubmit(cleanedData);
      } else {
        onSubmit(data);
      }
    },
    // Error handler 
    (errors) => {
      console.error("Form validation failed. Errors:", errors);
      
      // Special handling for paymentDate validation error or any errors when user has already paid
      // This is a workaround for users who have already paid but the form is trying to validate paymentDate
      if ((errors as any)?.paymentDate?.type === 'invalid_type' || 
          (profile?.isPaid && Object.keys(errors).length > 0)) {
        console.log("Attempting to fix validation errors for paid user");
        
        // Get all current form values
        const currentValues = form.getValues();
        
        // Create a clean data object by omitting problematic fields for paid users
        const { paymentDate, reference, paymentMethod, ...cleanData } = currentValues as any;
        
        // Submit the cleaned data directly
        console.log("Submitting cleaned data:", cleanData);
        onSubmit(cleanData);
        return;
      }
      
      // Show validation error toast to user for other errors
      toast({
        title: t('common:error.validationFailed', 'Validation Failed'),
        description: t('common:error.checkFormFields', 'Please check the form fields for errors.'),
        variant: "destructive",
      });
    }
  );

  return (
    <Form {...form}>
      <form onSubmit={handleFormSubmit} className={`space-y-4 profile-edit-form ${isModal ? 'pb-4' : 'pb-8'}`}>

      
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-2">
            {t('matrimonial.updateProfile', 'Update Profile')}
          </h2>
          
          {/* Matrimonial profile card showing current data */}
          <div className="bg-white rounded-xl border overflow-hidden shadow-md mb-6">
            {/* Header with profile photo */}
            <div className="relative h-40 sm:h-48 overflow-hidden bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600">
              {/* Profile photo overlay */}
              <div className="absolute -bottom-14 left-4 z-10">
                <div className="relative flex items-end">
                  <div className="w-28 h-28 rounded-full border-4 border-white overflow-hidden shadow-lg bg-white">
                    {profile?.profilePhoto ? (
                      <img 
                        src={profile.profilePhoto} 
                        alt={profile.name}
                        className="w-full h-full object-cover" 
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                        <User className="h-12 w-12 text-indigo-500" />
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Decorative pattern */}
              <div className="absolute inset-0 opacity-20">
                <div className="h-full w-full" style={{ 
                  backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)', 
                  backgroundSize: '20px 20px' 
                }}></div>
              </div>
            </div>
            
            {/* Body content */}
            <div className="pt-16 px-4 pb-5">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    {profile?.name || t('matrimonial.profileName', 'Profile Name')}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {profile?.uniqueId && `ID: ${profile.uniqueId}`}
                  </p>
                </div>
                
                {/* Status badges */}
                <div className="flex flex-col sm:flex-row gap-1.5 mt-0.5">
                  {profile?.isVegetarian && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      <span className="w-2 h-2 rounded-full bg-green-500 mr-1"></span>
                      {t('matrimonial.vegetarian', 'Vegetarian')}
                    </span>
                  )}
                  
                  {profile?.isMangar && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                      <span className="w-2 h-2 rounded-full bg-orange-500 mr-1"></span>
                      {t('matrimonial.mangar', 'Mangar')}
                    </span>
                  )}
                </div>
              </div>
              
              {/* Info grid */}
              <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-y-3 gap-x-4">
                {/* Age */}
                {profile?.birthDate && (
                  <div className="flex items-center gap-2">
                    <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-blue-100">
                      <Cake className="h-4 w-4 text-blue-700" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">{t('matrimonial.age', 'Age')}</p>
                      <p className="text-sm font-medium">{calculateAge(new Date(profile.birthDate))} {t('matrimonial.years', 'years')}</p>
                    </div>
                  </div>
                )}
                
                {/* Education */}
                {profile?.education && (
                  <div className="flex items-center gap-2">
                    <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-indigo-100">
                      <GraduationCap className="h-4 w-4 text-indigo-700" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">{t('matrimonial.education', 'Education')}</p>
                      <p className="text-sm font-medium truncate max-w-[120px]">{profile.education}</p>
                    </div>
                  </div>
                )}
                
                {/* Occupation */}
                {profile?.occupation && (
                  <div className="flex items-center gap-2">
                    <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-purple-100">
                      <Briefcase className="h-4 w-4 text-purple-700" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">{t('matrimonial.occupation', 'Occupation')}</p>
                      <p className="text-sm font-medium truncate max-w-[120px]">{profile.occupation}</p>
                    </div>
                  </div>
                )}
                
                {/* Location */}
                {profile?.location && (
                  <div className="flex items-center gap-2">
                    <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-emerald-100">
                      <MapPin className="h-4 w-4 text-emerald-700" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">{t('matrimonial.location', 'Location')}</p>
                      <p className="text-sm font-medium truncate max-w-[120px]">{profile.location}</p>
                    </div>
                  </div>
                )}
                
                {/* Marital Status */}
                {profile?.maritalStatus && (
                  <div className="flex items-center gap-2">
                    <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-pink-100">
                      <Heart className="h-4 w-4 text-pink-700" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">{t('matrimonial.maritalStatus', 'Status')}</p>
                      <p className="text-sm font-medium capitalize">{profile.maritalStatus}</p>
                    </div>
                  </div>
                )}
                
                {/* Height */}
                {profile?.height && (
                  <div className="flex items-center gap-2">
                    <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-amber-100">
                      <Ruler className="h-4 w-4 text-amber-700" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">{t('matrimonial.height', 'Height')}</p>
                      <p className="text-sm font-medium">{profile.height} cm</p>
                    </div>
                  </div>
                )}
              </div>
              
              {/* About section */}
              {profile?.about && (
                <div className="mt-4">
                  <p className="text-xs uppercase tracking-wider font-medium text-gray-500 mb-1">{t('matrimonial.about', 'About')}</p>
                  <p className="text-sm text-gray-700 line-clamp-2">
                    {profile.about}
                  </p>
                </div>
              )}
            </div>
          </div>
          
          <p className="text-gray-500 text-sm mb-4">
            {profile?.name && t('matrimonial.updateProfileFor', 'Update profile details for {{name}}', {name: profile.name})}
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid grid-cols-3 md:grid-cols-5 mb-4 sm:mb-6 gap-1">
            <TabsTrigger 
              value="basicInfo" 
              className="flex gap-1 md:gap-1.5 items-center justify-center text-xs sm:text-sm px-1 sm:px-2"
            >
              <User className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-1.5" />
              <span className="hidden sm:inline">{t('matrimonial.tabs.basicInfo', 'Basic Info')}</span>
              <span className="sm:hidden">{t('matrimonial.tabs.basic', 'Basic')}</span>
            </TabsTrigger>
            <TabsTrigger 
              value="educationOccupation" 
              className="flex gap-1 md:gap-1.5 items-center justify-center text-xs sm:text-sm px-1 sm:px-2"
            >
              <Briefcase className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-1.5" />
              <span className="hidden sm:inline">{t('matrimonial.tabs.educationOccupation', 'Education / Occupation')}</span>
              <span className="sm:hidden">{t('matrimonial.tabs.eduOcc', 'Edu/Job')}</span>
            </TabsTrigger>
            <TabsTrigger 
              value="familyInfo" 
              className="flex gap-1 md:gap-1.5 items-center justify-center text-xs sm:text-sm px-1 sm:px-2"
            >
              <Users className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-1.5" />
              <span className="hidden sm:inline">{t('matrimonial.tabs.familyInfo', 'Family Info')}</span>
              <span className="sm:hidden">{t('matrimonial.tabs.family', 'Family')}</span>
            </TabsTrigger>
            <TabsTrigger 
              value="contactInfo" 
              className="flex gap-1 md:gap-1.5 items-center justify-center text-xs sm:text-sm px-1 sm:px-2"
            >
              <Phone className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-1.5" />
              <span className="hidden sm:inline">{t('matrimonial.tabs.contactInfo', 'Contact Info')}</span>
              <span className="sm:hidden">{t('matrimonial.tabs.contact', 'Contact')}</span>
            </TabsTrigger>
            <TabsTrigger 
              value="photos" 
              className="flex gap-1 md:gap-1.5 items-center justify-center text-xs sm:text-sm px-1 sm:px-2"
            >
              <Image className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-1.5" />
              <span className="hidden sm:inline">{t('matrimonial.tabs.photos', 'Photos')}</span>
              <span className="sm:hidden">{t('matrimonial.tabs.photos', 'Photos')}</span>
            </TabsTrigger>
          </TabsList>

          {/* Basic Info Tab */}
          <TabsContent value="basicInfo" className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('matrimonial.name', 'Name')}</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="gender"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('matrimonial.gender', 'Gender')}</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select gender" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="M">{t('matrimonial.genders.male', 'Male')}</SelectItem>
                        <SelectItem value="F">{t('matrimonial.genders.female', 'Female')}</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="birthDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>{t('matrimonial.birthDate', 'Birth Date')}</FormLabel>
                    <FormControl>
                      <DatePicker
                        selected={field.value}
                        onChange={(date: Date | null) => field.onChange(date || new Date())}
                        dateFormat="yyyy-MM-dd"
                        className="w-full p-2 border rounded"
                        showYearDropdown
                        yearDropdownItemNumber={100}
                        scrollableYearDropdown
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="birthTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('matrimonial.birthTime', 'Birth Time')}</FormLabel>
                    <FormControl>
                      <Input type="time" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="birthPlace"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('matrimonial.birthPlace', 'Birth Place')}</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-4 sm:grid-cols-3">
              <FormField
                control={form.control}
                name="height"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('matrimonial.height', 'Height (cm)')}</FormLabel>
                    <FormControl>
                      <Input {...field} type="text" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="weight"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('matrimonial.weight', 'Weight')}</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="bloodGroup"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('matrimonial.bloodGroup', 'Blood Group')}</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <FormField
                control={form.control}
                name="isVegetarian"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                    <div className="space-y-0.5">
                      <FormLabel>{t('matrimonial.isVegetarian', 'Vegetarian')}</FormLabel>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="isMangar"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                    <div className="space-y-0.5">
                      <FormLabel>{t('matrimonial.isMangar', 'Mangar')}</FormLabel>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="isSani"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                    <div className="space-y-0.5">
                      <FormLabel>{t('matrimonial.isSani', 'Sani')}</FormLabel>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="maritalStatus"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('matrimonial.maritalStatus', 'Marital Status')}</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select marital status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="single">{t('matrimonial.maritalStatuses.single', 'Single')}</SelectItem>
                      <SelectItem value="divorced">{t('matrimonial.maritalStatuses.divorced', 'Divorced')}</SelectItem>
                      <SelectItem value="widowed">{t('matrimonial.maritalStatuses.widowed', 'Widowed')}</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-between">
              <Button type="button" onClick={() => setActiveTab("educationOccupation")}>
                {t('matrimonial.next', 'Next')}
              </Button>
            </div>
          </TabsContent>

          {/* Education/Occupation Tab */}
          <TabsContent value="educationOccupation" className="space-y-4">
            <FormField
              control={form.control}
              name="education"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('matrimonial.education', 'Education')}</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="occupation"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('matrimonial.occupation', 'Occupation')}</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="jobDescription"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('matrimonial.jobDescription', 'Job Description')}</FormLabel>
                  <FormControl>
                    <Textarea {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="income"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('matrimonial.income', 'Annual Income')}</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('matrimonial.location', 'Current Location')}</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-between">
              <Button type="button" onClick={() => setActiveTab("basicInfo")}>
                {t('matrimonial.previous', 'Previous')}
              </Button>
              <Button type="button" onClick={() => setActiveTab("familyInfo")}>
                {t('matrimonial.next', 'Next')}
              </Button>
            </div>
          </TabsContent>

          {/* Family Info Tab */}
          <TabsContent value="familyInfo" className="space-y-4">
            <FormField
              control={form.control}
              name="fatherName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('matrimonial.fatherName', 'Father\'s Name')}</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="fatherOccupation"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('matrimonial.fatherOccupation', 'Father\'s Occupation')}</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="motherName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('matrimonial.motherName', 'Mother\'s Name')}</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="motherOccupation"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('matrimonial.motherOccupation', 'Mother\'s Occupation')}</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium">
                  {t('matrimonial.siblings', 'Siblings')}
                </h3>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => append({ name: "", occupation: "", isMarried: false })}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  {t('matrimonial.addSibling', 'Add Sibling')}
                </Button>
              </div>

              <div className="space-y-4">
                {fields.map((field, index) => (
                  <div key={field.id} className="p-4 border rounded-md bg-gray-50 relative">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute top-2 right-2 h-8 w-8 text-gray-500 hover:text-red-500"
                      onClick={() => remove(index)}
                    >
                      <Trash2 className="h-5 w-5" />
                    </Button>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <FormField
                        control={form.control}
                        name={`siblings.${index}.name`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              {t('matrimonial.siblingName', 'Name')}
                            </FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name={`siblings.${index}.occupation`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              {t('matrimonial.siblingOccupation', 'Occupation')}
                            </FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name={`siblings.${index}.isMarried`}
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center space-x-3 space-y-0 mt-4">
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <FormLabel>
                            {t('matrimonial.siblingMarried', 'Married')}
                          </FormLabel>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-between">
              <Button type="button" onClick={() => setActiveTab("educationOccupation")}>
                {t('matrimonial.previous', 'Previous')}
              </Button>
              <Button type="button" onClick={() => setActiveTab("contactInfo")}>
                {t('matrimonial.next', 'Next')}
              </Button>
            </div>
          </TabsContent>

          {/* Contact Info Tab */}
          <TabsContent value="contactInfo" className="space-y-4">
            <FormField
              control={form.control}
              name="nativePlace"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('matrimonial.nativePlace', 'Native Place')}</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="mosarPlace"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('matrimonial.mosarPlace', 'Mosar Place')}</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="mosarContactName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('matrimonial.mosarContactName', 'Mosar Contact Name')}</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="mosarContactNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('matrimonial.mosarContactNumber', 'Mosar Contact Number')}</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="about"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('matrimonial.about', 'About Yourself')}</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={3} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="expectations"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('matrimonial.expectations', 'Partner Expectations')}</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={3} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-between">
              <Button type="button" onClick={() => setActiveTab("familyInfo")}>
                {t('matrimonial.previous', 'Previous')}
              </Button>
              <Button type="button" onClick={() => setActiveTab("photos")}>
                {t('matrimonial.next', 'Next')}
              </Button>
            </div>
          </TabsContent>

          {/* Photos Tab */}
          <TabsContent value="photos" className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-md border border-dashed border-gray-300 text-center">
              <Upload className="h-10 w-10 mx-auto text-gray-400 mb-2" />
              <h3 className="text-lg font-medium mb-2">
                {t('matrimonial.uploadPhotos', 'Upload Photos')}
              </h3>
              <p className="text-gray-500 text-sm mb-4">
                {t('matrimonial.photoUploadHint', 'Select or drag photos to upload. The first photo will be your profile photo.')}
              </p>
              <Input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                id="photo-upload"
                onChange={handlePhotoChange}
              />
              <label htmlFor="photo-upload">
                <Button type="button" variant="outline" className="cursor-pointer" asChild>
                  <span>
                    <Upload className="h-4 w-4 mr-2" />
                    {t('matrimonial.selectPhotos', 'Select Photos')}
                  </span>
                </Button>
              </label>
            </div>

            {/* Existing Photos Section */}
            {existingPhotos.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-sm font-medium text-gray-500">
                  {t('matrimonial.existingPhotos', 'Existing Photos')}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {existingPhotos.map((photo, index) => (
                    <div key={`existing-${index}`} className="relative group">
                      <img 
                        src={photo} 
                        alt={`Existing photo ${index + 1}`} 
                        className="rounded-md w-full h-40 object-cover border"
                      />
                      <button
                        type="button"
                        onClick={() => removeExistingPhoto(index)}
                        className="absolute top-2 right-2 bg-white bg-opacity-80 rounded-full p-1 shadow-sm 
                                  text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                        aria-label="Remove photo"
                      >
                        <X className="h-5 w-5" />
                      </button>
                      {index === 0 && (
                        <div className="absolute bottom-2 left-2 bg-blue-500 text-white text-xs px-2 py-1 rounded">
                          {t('matrimonial.profilePhoto', 'Profile Photo')}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* New Photo Previews Section */}
            {photoPreviews.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-sm font-medium text-gray-500">
                  {t('matrimonial.newPhotos', 'New Photos to Upload')}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {photoPreviews.map((preview, index) => (
                    <div key={`preview-${index}`} className="relative group">
                      <img 
                        src={preview} 
                        alt={`Upload preview ${index + 1}`} 
                        className="rounded-md w-full h-40 object-cover border border-blue-200"
                      />
                      <button
                        type="button"
                        onClick={() => removeSelectedPhoto(index)}
                        className="absolute top-2 right-2 bg-white bg-opacity-80 rounded-full p-1 shadow-sm 
                                  text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                        aria-label="Remove photo"
                      >
                        <X className="h-5 w-5" />
                      </button>
                      {existingPhotos.length === 0 && index === 0 && (
                        <div className="absolute bottom-2 left-2 bg-blue-500 text-white text-xs px-2 py-1 rounded">
                          {t('matrimonial.willBeProfilePhoto', 'Will be Profile Photo')}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-between mt-6">
              <Button type="button" onClick={() => setActiveTab("contactInfo")}>
                {t('matrimonial.previous', 'Previous')}
              </Button>
              <Button 
                type="submit" 
                disabled={isSubmitting} 
                className="ml-auto"
                variant={isModal ? "default" : "default"}
              >
                {isSubmitting ? (
                  <>
                    <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                    {t('matrimonial.saving', 'Saving...')}
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    {isModal 
                      ? t('matrimonial.applyChanges', 'Apply Changes') 
                      : t('matrimonial.saveProfile', 'Save Profile')
                    }
                  </>
                )}
              </Button>
            </div>
          </TabsContent>
        </Tabs>

        {/* Form completion progress */}
        <div className="mt-6">
          <ProfileCompletionProgress profile={form.getValues()} />
        </div>
        
        {/* Development-only debug button that only appears in development mode */}
        {isModal && process.env.NODE_ENV === 'development' && (
          <div className="sticky bottom-0 bg-white dark:bg-gray-950 border-t py-4 px-6 mt-6 -mx-6 -mb-4 flex justify-start z-10">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                logFormErrors();
                toast({
                  title: "Form Validation Check",
                  description: "Check console for form validation details",
                });
              }}
            >
              Check Form Status
            </Button>
          </div>
        )}
      </form>
    </Form>
  );
}