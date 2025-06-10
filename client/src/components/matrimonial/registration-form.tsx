import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { type InsertMatrimonialProfile } from "@shared/schema";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format, subYears } from "date-fns";
import { Calendar as CalendarIcon, UserPlus, ChevronLeft, ChevronRight, X, Plus, Trash2, Info, Edit } from "lucide-react";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import DatePicker from "react-datepicker";
import { Switch } from "@/components/ui/switch";
import "react-datepicker/dist/react-datepicker.css";
import ProfileCompletionProgress from "./profile-completion-progress";
import { PaymentInstructions } from "./payment-instructions";
import FloatingProgressWidget from "./floating-progress-widget";
import TabbedEditForm from "./tabbed-edit-form";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";

const MARITAL_STATUS = ["single", "divorced", "widowed"];

// Validation schema for basic details only - lenient validation that shows warnings but allows submission
const basicDetailsValidation = z.object({
  name: z.string().optional().refine(val => !val || val.length >= 2, "Name should be at least 2 characters"),
  gender: z.enum(["M", "F"]).optional(),
  birthDate: z.date().optional(),
  height: z.string().optional().refine(val => !val || val.length >= 1, "Height should be provided"),
  education: z.string().optional().refine(val => !val || val.length >= 2, "Education should be provided"),
  occupation: z.string().optional().refine(val => !val || val.length >= 2, "Occupation should be provided"),
  location: z.string().optional().refine(val => !val || val.length >= 2, "Location should be provided"),
  contact: z.string().optional().refine(val => !val || (val.length >= 10 && val.length <= 15), "Contact should be 10-15 digits"),
  // Allow all other fields to be optional
  birthTime: z.string().optional(),
  birthPlace: z.string().optional(),
  weight: z.string().optional(),
  bloodGroup: z.string().optional(),
  isVegetarian: z.boolean().optional(),
  isMangar: z.boolean().optional(),
  isSani: z.boolean().optional(),
  jobDescription: z.string().optional(),
  income: z.string().optional(),
  maritalStatus: z.string().optional(),
  about: z.string().optional(),
  expectations: z.string().optional(),
  email: z.string().optional(),
  fatherName: z.string().optional(),
  fatherOccupation: z.string().optional(),
  motherName: z.string().optional(),
  motherOccupation: z.string().optional(),
  siblings: z.array(z.any()).optional(),
  nativePlace: z.string().optional(),
  mosarPlace: z.string().optional(),
  mosarContactName: z.string().optional(),
  mosarContactNumber: z.string().optional(),
});

export default function RegistrationForm() {
  const { toast } = useToast();
  const { t } = useTranslation(['matrimonial', 'common']);
  const { isMatrimonialUser } = useAuth();
  const [createdProfileId, setCreatedProfileId] = useState<number | null>(null);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [existingProfile, setExistingProfile] = useState<any>(null);
  const [location] = useLocation();
  
  // Check if we have an edit parameter in the URL
  const params = new URLSearchParams(location.split('?')[1] || '');
  const editProfileId = params.get('edit');
  
  // If we're editing, use the tabbed form instead
  if (editProfileId) {
    console.log("Rendering tabbed edit form for profile:", editProfileId);
    return <TabbedEditForm profileId={editProfileId} />;
  }
  
  // Fetch user's matrimonial profile if they are logged in (regardless of role)
  // This allows both 'matrimonial' role and regular 'user' role to edit their profiles
  const { user } = useAuth();
  const isUserLoggedIn = !!user;
  
  const { data: userProfiles, isLoading: isLoadingProfiles } = useQuery({
    queryKey: ['/api/matrimonial/profiles/user'],
    queryFn: async () => {
      const response = await fetch('/api/matrimonial/profiles/user');
      if (!response.ok) {
        throw new Error('Failed to fetch user profiles');
      }
      return response.json();
    },
    enabled: isUserLoggedIn, // Allow any logged-in user to check for their profiles
  });

  // Check if there's an existing profile and set the editing state, only if explicitly editing
  useEffect(() => {
    // Only load existing profile data if we have profiles AND either:
    // 1. We're explicitly editing a profile (editProfileId is provided), or
    // 2. We're on our own profile page and want to see our profiles
    if (userProfiles && userProfiles.length > 0 && editProfileId) {
      let profileToEdit;
      
      // Find the profile by ID from the URL parameter
      profileToEdit = userProfiles.find((p: any) => p.id.toString() === editProfileId);
      
      if (!profileToEdit) {
        toast({
          title: "Profile Not Found",
          description: "The requested profile could not be found or you don't have permission to edit it.",
          variant: "destructive"
        });
        return;
      }
      
      // Set the editing states
      setExistingProfile(profileToEdit);
      setIsEditing(true);
      setCreatedProfileId(profileToEdit.id);
      
      // Format dates and other values for the form
      const formattedProfile = {
        ...profileToEdit,
        // Ensure birthDate is a Date object
        birthDate: profileToEdit.birthDate ? new Date(profileToEdit.birthDate) : new Date(),
        // Convert boolean strings to actual booleans if needed
        isVegetarian: typeof profileToEdit.isVegetarian === 'string' 
          ? profileToEdit.isVegetarian === 'true' 
          : !!profileToEdit.isVegetarian,
        isMangar: typeof profileToEdit.isMangar === 'string' 
          ? profileToEdit.isMangar === 'true' 
          : !!profileToEdit.isMangar,
        isSani: typeof profileToEdit.isSani === 'string' 
          ? profileToEdit.isSani === 'true' 
          : !!profileToEdit.isSani,
        // Format siblings array properly if it exists
        siblings: profileToEdit.siblings || []
      };
      
      // Reset form with the profile data
      form.reset(formattedProfile);
      
      console.log("Loaded existing profile for editing:", profileToEdit);
    }
  }, [userProfiles, editProfileId, toast]);

  const maxDate = subYears(new Date(), 18);

  const form = useForm<any>({
    resolver: zodResolver(basicDetailsValidation),
    defaultValues: {
      name: "",
      gender: "M",
      birthDate: new Date(),
      birthTime: "12:00",
      birthPlace: "",
      height: "",
      weight: "",
      bloodGroup: "",
      isVegetarian: true,
      isMangar: false,
      isSani: false,
      education: "",
      occupation: "",
      jobDescription: "",
      income: "",
      location: "",
      maritalStatus: "single",
      about: "",
      expectations: "",
      contact: "",
      email: "",
      fatherName: "",
      fatherOccupation: "",
      motherName: "",
      motherOccupation: "",
      siblings: [],
      nativePlace: "",
      mosarPlace: "",
      mosarContactName: "",
      mosarContactNumber: "",
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "siblings",
  });

  // Mutation for creating a new profile
  const registerProfile = useMutation({
    mutationFn: async (data: InsertMatrimonialProfile) => {
      console.log("Submitting profile data:", JSON.stringify(data));
      
      try {
        const res = await apiRequest("POST", "/api/matrimonial/profiles", data);
        console.log("Response status:", res.status);
        
        if (!res.ok) {
          console.error("Error response status:", res.status);
          const errorText = await res.text();
          console.error("Error response text:", errorText);
          throw new Error(`Failed to register profile: ${errorText}`);
        }
        
        return res.json();
      } catch (error) {
        console.error("Error in registerProfile mutation:", error);
        throw error;
      }
    },
    onSuccess: (data) => {
      console.log("Profile created successfully:", data);
      queryClient.invalidateQueries({ queryKey: ["/api/matrimonial/profiles/search"] });
      queryClient.invalidateQueries({ queryKey: ["/api/matrimonial/profiles/user"] });
      toast({
        title: t("matrimonial.register.success.title"),
        description: t("matrimonial.register.success.description"),
      });
      form.reset();
    },
    onError: (error) => {
      console.error("Profile creation failed:", error);
      toast({
        title: t("matrimonial.register.error.title"),
        description: error instanceof Error ? error.message : t("matrimonial.register.error.description"),
        variant: "destructive",
      });
    },
  });
  
  // Mutation for updating an existing profile
  const updateProfile = useMutation({
    mutationFn: async (data: { id: number, profile: InsertMatrimonialProfile }) => {
      console.log("Updating profile data:", JSON.stringify(data));
      
      try {
        const res = await apiRequest("PATCH", `/api/matrimonial/profiles/${data.id}`, data.profile);
        console.log("Update response status:", res.status);
        
        if (!res.ok) {
          console.error("Update error response status:", res.status);
          const errorText = await res.text();
          console.error("Update error response text:", errorText);
          throw new Error(`Failed to update profile: ${errorText}`);
        }
        
        return res.json();
      } catch (error) {
        console.error("Error in updateProfile mutation:", error);
        throw error;
      }
    },
    onSuccess: (data) => {
      console.log("Profile updated successfully:", data);
      queryClient.invalidateQueries({ queryKey: ["/api/matrimonial/profiles/search"] });
      queryClient.invalidateQueries({ queryKey: ["/api/matrimonial/profiles/user"] });
      toast({
        title: t("matrimonial.edit.success.title", "Profile Updated"),
        description: t("matrimonial.edit.success.description", "Your profile has been updated successfully."),
      });
    },
    onError: (error) => {
      console.error("Profile update failed:", error);
      toast({
        title: t("matrimonial.edit.error.title", "Update Failed"),
        description: error instanceof Error ? error.message : t("matrimonial.edit.error.description", "Failed to update your profile. Please try again."),
        variant: "destructive",
      });
    },
  });

  const [selectedPhotos, setSelectedPhotos] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const [previewIndex, setPreviewIndex] = useState<number>(0);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    console.log("Photo selection change, selected files:", files.length, "existing photos:", selectedPhotos.length);

    // Accept all photos without validation
    if (files.length > 0) {
      const newPreviews = files.map(file => URL.createObjectURL(file));
      setSelectedPhotos(prev => [...prev, ...files]);
      setPhotoPreviews(prev => [...prev, ...newPreviews]);
    }
  };

  const removePhoto = (index: number) => {
    setSelectedPhotos(prev => prev.filter((_, i) => i !== index));
    setPhotoPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: any) => {
    console.log("Submit function called, isEditing:", isEditing, "existingProfile:", existingProfile?.id);
    console.log("Validation data:", data);
    console.log("Number of photos:", selectedPhotos.length);
    console.log("User authentication state:", user);
    
    // Debug: Check all form errors
    const formErrors = form.formState.errors;
    console.log("Form validation errors:", formErrors);
    console.log("Form is valid:", form.formState.isValid);
    console.log("Form dirty fields:", form.formState.dirtyFields);
    
    // Skip field validation as requested
    
    // Check if user is authenticated
    if (!user || !user.id) {
      toast({
        title: "Authentication Error",
        description: "Your session has expired. Please log in again and try again.",
        variant: "destructive",
      });
      return;
    }
    
    // Skip photo and form validation as requested
    
    // Set the submitting state to true to show loading indicators
    setIsSubmitting(true);
    
    // Show a toast notification that form submission is in progress
    toast({
      title: "Creating Profile...",
      description: "Please wait while your profile is being created.",
    });
    
    try {
      // For editing an existing profile
      if (isEditing && existingProfile) {
        console.log("Attempting to update profile with ID:", existingProfile.id);
        console.log("Update payload:", JSON.stringify(data, null, 2));
        
        // Show toast notification that update is in progress
        toast({
          title: t("matrimonial.edit.updating", "Updating Profile..."),
          description: t("matrimonial.edit.pleaseWait", "Please wait while your profile is being updated."),
        });
        
        try {
          // Update the profile with the new data
          const updatedProfile = await updateProfile.mutateAsync({
            id: existingProfile.id,
            profile: data
          });
          
          console.log("Profile updated:", updatedProfile);
          
          // Reset submitting state
          setIsSubmitting(false);
          
          // Show success toast
          toast({
            title: t("matrimonial.edit.success", "Profile Updated"),
            description: t("matrimonial.edit.successMessage", "Your profile has been successfully updated."),
          });
        } catch (error) {
          console.error("Error updating profile:", error);
          setIsSubmitting(false);
          toast({
            title: t("error"),
            description: error instanceof Error ? error.message : t("matrimonial.edit.error.description", "Failed to update profile"),
            variant: "destructive",
          });
          return;
        }
        
        // Only check for photos if new ones were added
        if (selectedPhotos.length > 0) {
          let uploadSuccesses = 0;
          let uploadFailures = 0;
          
          // Upload photos to the updated profile
          // Function to upload a single photo is defined below
          const uploadSinglePhoto = (photo: File, isProfilePhoto: boolean, profileId: number): Promise<void> => {
            return new Promise((resolve, reject) => {
              // Create form data
              const formData = new FormData();
              formData.append('photo', photo);
              formData.append('isProfilePhoto', isProfilePhoto ? 'true' : 'false');
              
              // Use XMLHttpRequest
              try {
                const xhr = new XMLHttpRequest();
                xhr.onreadystatechange = function() {
                  if (xhr.readyState === 4) {
                    if (xhr.status >= 200 && xhr.status < 300) {
                      uploadSuccesses++;
                      resolve();
                    } else {
                      uploadFailures++;
                      reject(new Error(`Failed to upload photo. Server returned ${xhr.status}`));
                    }
                  }
                };
                
                xhr.onerror = function() {
                  uploadFailures++;
                  reject(new Error('Network error during photo upload'));
                };
                
                xhr.timeout = 30000;
                xhr.open('POST', `/api/matrimonial/profiles/${profileId}/photo`, true);
                xhr.send(formData);
              } catch (err) {
                uploadFailures++;
                reject(err);
              }
            });
          };
          
          // Upload photos
          for (let i = 0; i < selectedPhotos.length; i++) {
            try {
              await uploadSinglePhoto(selectedPhotos[i], i === 0, existingProfile.id);
            } catch (error) {
              console.error(`Error uploading photo ${i}:`, error);
            }
          }
          
          // Show feedback about uploads
          if (uploadFailures > 0) {
            toast({
              title: "Partial Photo Upload",
              description: `${uploadSuccesses} photos uploaded successfully, ${uploadFailures} failed.`,
              variant: "destructive",
            });
          } else if (uploadSuccesses > 0) {
            toast({
              title: "Photos Uploaded",
              description: `Successfully uploaded ${uploadSuccesses} new photos.`,
            });
          }
          
          // Clear the photo selection
          setSelectedPhotos([]);
          setPhotoPreviews([]);
        }
        
        // Reset the submitting state
        setIsSubmitting(false);
        
        return;
      }
      
      // No photo validation check at all
      console.log("No photo validation - continuing with profile creation with", selectedPhotos.length, "photos");
      
      // Create a copy of the data object with photos
      const dataWithPhotos = {
        ...data,
        photos: selectedPhotos.map(photo => URL.createObjectURL(photo))
      };
      
      console.log("Photo validation passed - continuing with profile creation with", selectedPhotos.length, "photos");

      // Create a new profile
      // No need to format the birthDate - it's already in the format expected by the schema
      
      // Send the data with photos to the backend
      console.log("About to submit profile data:", {
        ...dataWithPhotos,
        photos: `[${dataWithPhotos.photos?.length || 0} photos]`
      });
      
      const profile = await registerProfile.mutateAsync(dataWithPhotos);

      if (profile.id) {
        // Set the profile ID for the payment section
        setCreatedProfileId(profile.id);
        
        let uploadSuccesses = 0;
        let uploadFailures = 0;
        
        // Function to upload a single photo using a completely different approach
        const uploadSinglePhoto = (photo: File, isProfilePhoto: boolean): Promise<void> => {
          return new Promise((resolve, reject) => {
            // Create a form element
            const form = document.createElement('form');
            form.enctype = 'multipart/form-data';
            form.method = 'post';
            form.style.display = 'none';
            
            // Create a FormData object directly
            const formData = new FormData();
            
            // Add the photo file
            formData.append('photo', photo);
            formData.append('isProfilePhoto', isProfilePhoto ? 'true' : 'false');
            
            // Use XMLHttpRequest with extra error handling
            try {
              const xhr = new XMLHttpRequest();
              
              // Set up event handlers first
              xhr.onreadystatechange = function() {
                console.log(`Photo upload state changed: ${xhr.readyState}, status: ${xhr.status}`);
                
                if (xhr.readyState === 4) { // DONE
                  if (xhr.status >= 200 && xhr.status < 300) {
                    // Success!
                    uploadSuccesses++;
                    console.log('Photo upload successful:', xhr.responseText);
                    resolve();
                  } else {
                    uploadFailures++;
                    console.error('Photo upload failed:', xhr.status, xhr.statusText);
                    console.error('Response:', xhr.responseText);
                    reject(new Error(`Failed to upload photo. Server returned ${xhr.status}`));
                  }
                }
              };
              
              xhr.onerror = function(e) {
                uploadFailures++;
                console.error('Network error during photo upload:', e);
                reject(new Error('Network error during photo upload'));
              };
              
              xhr.ontimeout = function() {
                uploadFailures++;
                console.error('Photo upload timed out');
                reject(new Error('Photo upload timed out'));
              };
              
              // Set timeout to 30 seconds
              xhr.timeout = 30000;
              
              // Set up the request
              console.log(`Opening connection to /api/matrimonial/profiles/${profile.id}/photo`);
              xhr.open('POST', `/api/matrimonial/profiles/${profile.id}/photo`, true);
              
              // Send the form data
              console.log('Sending photo data...');
              xhr.send(formData);
              
              console.log('Photo upload request initiated');
            } catch (err) {
              uploadFailures++;
              console.error('Exception during photo upload setup:', err);
              reject(err);
            }
          });
        };
        
        // First upload profile photo
        try {
          console.log('Uploading profile photo...');
          await uploadSinglePhoto(selectedPhotos[0], true);
        } catch (error) {
          console.error('Error uploading profile photo:', error);
        }
        
        // Upload additional photos
        for (let i = 1; i < selectedPhotos.length; i++) {
          try {
            console.log(`Uploading additional photo ${i}...`);
            await uploadSinglePhoto(selectedPhotos[i], false);
          } catch (error) {
            console.error(`Error uploading additional photo ${i}:`, error);
          }
        }
        
        // Provide feedback based on upload results and reset form
        let toastMessage = "";
        let toastTitle = "Success";
        let toastVariant: "default" | "destructive" | undefined = "default";
        
        if (uploadFailures > 0) {
          if (uploadSuccesses > 0) {
            toastTitle = "Partial Success";
            toastMessage = `Profile created but ${uploadFailures} of ${selectedPhotos.length} photos failed to upload. You can edit your profile to add more photos later.`;
            toastVariant = "destructive";
          } else {
            toastTitle = "Warning";
            toastMessage = "Profile created successfully but photo uploads failed. You can edit your profile to add photos later.";
            toastVariant = "destructive";
          }
        } else {
          toastMessage = "Profile created successfully with all photos!";
        }

        // Don't reset the profile ID, as we want to keep showing the payment section
        // Reset form after successful submission
        form.reset();
        setSelectedPhotos([]);
        setPhotoPreviews([]);

        // Show a single toast with the appropriate message
        toast({
          title: toastTitle,
          description: toastMessage,
          variant: toastVariant,
        });
      }
    } catch (error) {
      console.error("Profile creation error:", error);
      // Reset submitting state
      setIsSubmitting(false);
      
      // Enhanced error message extraction
      let errorTitle = t("error");
      let errorMessage = t("matrimonial.register.error.description");
      
      if (error instanceof Error) {
        // Attempt to parse the error message for server response details
        const jsonMatch = error.message.match(/Failed to register profile: (.*)/);
        
        if (jsonMatch && jsonMatch[1]) {
          try {
            const errorObj = JSON.parse(jsonMatch[1]);
            
            if (errorObj.message) {
              // Use server's specific error message
              errorMessage = errorObj.message;
            } else if (errorObj.error) {
              errorMessage = errorObj.error;

              // Check for specific error conditions
              if (errorMessage.includes("Profile limit reached")) {
                errorTitle = "Profile Limit Reached";
                errorMessage = "You have already created a matrimonial profile. Please edit your existing profile instead.";
              } else if (errorMessage.includes("must be logged in")) {
                errorTitle = "Authentication Required";
                errorMessage = "You must be logged in to create a profile.";
              }
            }
          } catch (e) {
            // If parsing fails, use the raw message
            errorMessage = error.message;
          }
        } else {
          errorMessage = error.message;
        }
      }
      
      toast({
        title: errorTitle,
        description: errorMessage,
        variant: "destructive",
      });
    }
    
    // Ensure submitting state is reset if not already done
    setIsSubmitting(false);
  };


  const nextImage = () => {
    setPreviewIndex((prev) => (prev + 1) % photoPreviews.length);
  };

  const previousImage = () => {
    setPreviewIndex((prev) =>
      prev === 0 ? photoPreviews.length - 1 : prev - 1
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Floating Progress Widget */}
      <FloatingProgressWidget profile={form.getValues()} />
      
      <Card className="p-6">
        <div className="bg-white p-4 sm:p-6 rounded-xl border shadow-md overflow-hidden relative mb-6">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-600"></div>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="p-2 sm:p-2.5 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
              <UserPlus className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <h2 className="text-base sm:text-lg font-semibold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-700">
              {isEditing ? t("matrimonial.edit.title", "Edit Matrimonial Profile") : t("matrimonial.register.title")}
            </h2>
          </div>
        </div>

        {/* Add profile status notice for editing */}
        {isEditing && existingProfile && (
          <div className="bg-white p-4 sm:p-6 rounded-xl border border-blue-100 mb-6">
            <div className="flex items-center gap-2 bg-blue-50 p-3 rounded-lg">
              <div className="p-2 rounded-full bg-blue-100 flex-shrink-0">
                <Info className="h-4 w-4 text-blue-600" />
              </div>
              <div className="text-sm text-blue-800">
                {existingProfile.status === 'pending' ? (
                  t("matrimonial.edit.pendingNotice", "Your profile is pending admin approval. You can make changes, but they will need to be approved before becoming visible.")
                ) : existingProfile.status === 'approved' || existingProfile.status === 'visible' ? (
                  t("matrimonial.edit.approvedNotice", "Your profile has been approved. Any changes you make will be immediately visible to others.")
                ) : (
                  t("matrimonial.edit.statusNotice", `Your profile status is: ${existingProfile.status}`)
                )}
              </div>
            </div>
          </div>
        )}

        <div className="bg-white p-4 sm:p-6 rounded-xl border border-indigo-100 mb-6">
          <div className="flex items-center gap-2 bg-indigo-50 p-3 rounded-lg">
            <div className="p-2 rounded-full bg-indigo-100 flex-shrink-0">
              <UserPlus className="h-4 w-4 text-indigo-600" />
            </div>
            <div className="text-sm text-indigo-800">
              {t("matrimonial.register.form.formInstructions", "Fill out this form with your profile information")}
            </div>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5 mb-2">
                <div className="w-1.5 h-6 bg-gradient-to-b from-indigo-500 to-purple-600 rounded-full"></div>
                <h3 className="text-lg font-semibold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-700">
                  {t("matrimonial.register.form.basicInformation")}
                </h3>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {t("matrimonial.register.form.name")}
                      </FormLabel>
                      <FormControl>
                        <Input placeholder={t("matrimonial.register.form.namePlaceholder")} {...field} />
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
                      <FormLabel>
                        {t("matrimonial.register.form.gender")}
                      </FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={t("matrimonial.register.form.genderPlaceholder")} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="M">{t("matrimonial.search.male")}</SelectItem>
                          <SelectItem value="F">{t("matrimonial.search.female")}</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="birthDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>
                        {t("matrimonial.register.form.birthDate")}
                      </FormLabel>
                      <FormControl>
                        <DatePicker
                          selected={field.value ? new Date(field.value) : null}
                          onChange={(date: Date | null) => {
                            if (date) {
                              field.onChange(date);
                            }
                          }}
                          maxDate={maxDate}
                          showMonthDropdown
                          showYearDropdown
                          dropdownMode="select"
                          placeholderText={t("matrimonial.register.form.birthDatePlaceholder")}
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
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
                      <FormLabel>
                        {t("matrimonial.register.form.birthTime")}
                      </FormLabel>
                      <FormControl>
                        <input
                          type="time"
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          {...field}
                        />
                      </FormControl>
                      
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="birthPlace"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {t("matrimonial.register.form.birthPlace")}
                      </FormLabel>
                      <FormControl>
                        <Input placeholder={t("matrimonial.register.form.birthPlacePlaceholder")} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="height"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {t("matrimonial.register.form.height")}
                      </FormLabel>
                      <FormControl>
                        <Input placeholder={t("matrimonial.register.form.heightPlaceholder")} {...field} />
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
                      <FormLabel>
                        {t("matrimonial.register.form.weight")}
                      </FormLabel>
                      <FormControl>
                        <Input placeholder={t("matrimonial.register.form.weightPlaceholder")} {...field} />
                      </FormControl>
                      
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="bloodGroup"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {t("matrimonial.register.form.bloodGroup")}
                      </FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={t("matrimonial.register.form.selectBloodGroup")} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                            <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="isVegetarian"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">{t("matrimonial.register.form.vegetarian")}</FormLabel>
                        <FormDescription>
                          {t("matrimonial.register.form.dietaryPreference")}
                        </FormDescription>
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
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">{t("matrimonial.register.form.mangal")}</FormLabel>
                        <FormDescription>
                          {t("matrimonial.register.form.haveYouMangal")}
                        </FormDescription>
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
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">{t("matrimonial.register.form.shani")}</FormLabel>
                        <FormDescription>
                          {t("matrimonial.register.form.haveYouShani")}
                        </FormDescription>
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
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2.5 mb-2">
                <div className="w-1.5 h-6 bg-gradient-to-b from-indigo-500 to-purple-600 rounded-full"></div>
                <h3 className="text-lg font-semibold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-700">
                  {t("matrimonial.register.form.familyInformation")}
                </h3>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="fatherName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {t("matrimonial.register.form.fatherName")}
                      </FormLabel>
                      <FormControl>
                        <Input placeholder={t("matrimonial.register.form.fatherNamePlaceholder")} {...field} />
                      </FormControl>
                      
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="fatherOccupation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {t("matrimonial.register.form.fatherOccupation")}
                      </FormLabel>
                      <FormControl>
                        <Input placeholder={t("matrimonial.register.form.fatherOccupationPlaceholder")} {...field} />
                      </FormControl>
                      
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="motherName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {t("matrimonial.register.form.motherName")}
                      </FormLabel>
                      <FormControl>
                        <Input placeholder={t("matrimonial.register.form.motherNamePlaceholder")} {...field} />
                      </FormControl>
                      
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="motherOccupation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {t("matrimonial.register.form.motherOccupation")}
                      </FormLabel>
                      <FormControl>
                        <Input placeholder={t("matrimonial.register.form.motherOccupationPlaceholder")} {...field} />
                      </FormControl>
                      
                    </FormItem>
                  )}
                />
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between bg-indigo-50 p-3 rounded-lg">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-full bg-indigo-100 flex-shrink-0">
                      <UserPlus className="h-4 w-4 text-indigo-600" />
                    </div>
                    <h4 className="text-base font-medium text-indigo-900">{t("matrimonial.register.form.siblings")}</h4>
                  </div>
                  <Button
                    type="button"
                    variant="default"
                    size="sm"
                    className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white transition-all duration-300 shadow-sm hover:shadow"
                    onClick={() => append({ name: '', occupation: '', isMarried: false })}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    {t("matrimonial.register.form.addSibling")}
                  </Button>
                </div>
                <div className="space-y-4">
                  {fields.map((field, index) => (
                    <Card key={field.id} className="p-4">
                      <div className="grid gap-4 md:grid-cols-2">
                        <FormField
                          control={form.control}
                          name={`siblings.${index}.name`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                {t("matrimonial.register.form.siblingName")}
                              </FormLabel>
                              <FormControl>
                                <Input placeholder={t("matrimonial.register.form.siblingNamePlaceholder")} {...field} />
                              </FormControl>
                              
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`siblings.${index}.occupation`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                {t("matrimonial.register.form.siblingOccupation")}
                              </FormLabel>
                              <FormControl>
                                <Input placeholder={t("matrimonial.register.form.siblingOccupationPlaceholder")} {...field} />
                              </FormControl>
                              
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`siblings.${index}.isMarried`}
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                              <div className="space-y-0.5">
                                <FormLabel className="text-base">{t("matrimonial.register.form.siblingMaritalStatus")}</FormLabel>
                                <FormDescription>
                                  {t("matrimonial.register.form.isSiblingMarried")}
                                </FormDescription>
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
                        <div className="flex items-center justify-end md:col-span-2">
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={() => remove(index)}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            {t("matrimonial.register.form.remove")}
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            </div>

            <FormField
              control={form.control}
              name="education"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t("matrimonial.register.form.education")}
                  </FormLabel>
                  <FormControl>
                    <Input placeholder={t("matrimonial.register.form.educationPlaceholder")} {...field} />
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
                  <FormLabel>
                    {t("matrimonial.register.form.occupation")}
                  </FormLabel>
                  <FormControl>
                    <Input placeholder={t("matrimonial.register.form.occupationPlaceholder")} {...field} />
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
                  <FormLabel>
                    {t("matrimonial.register.form.jobDescription")}
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={t("matrimonial.register.form.jobDescriptionPlaceholder")}
                      className="min-h-[100px]"
                      {...field}
                    />
                  </FormControl>
                  
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="income"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t("matrimonial.register.form.income")}
                  </FormLabel>
                  <FormControl>
                    <Input placeholder={t("matrimonial.register.form.incomePlaceholder")} {...field} />
                  </FormControl>
                  
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t("matrimonial.register.form.currentAddress")}
                  </FormLabel>
                  <FormControl>
                    <Input placeholder={t("matrimonial.register.form.currentAddressPlaceholder")} {...field} />
                  </FormControl>
                  
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="nativePlace"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t("matrimonial.register.form.nativePlace")}
                  </FormLabel>
                  <FormControl>
                    <Input placeholder={t("matrimonial.register.form.nativePlacePlaceholder")} {...field} />
                  </FormControl>
                  
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="mosarPlace"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t("matrimonial.register.form.mosarPlace")}
                  </FormLabel>
                  <FormControl>
                    <Input placeholder={t("matrimonial.register.form.mosarPlacePlaceholder")} {...field} />
                  </FormControl>
                  
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="mosarContactName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t("matrimonial.register.form.mosarContactName")}
                  </FormLabel>
                  <FormControl>
                    <Input placeholder={t("matrimonial.register.form.mosarContactNamePlaceholder")} {...field} />
                  </FormControl>
                  
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="mosarContactNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t("matrimonial.register.form.mosarContactNumber")}
                  </FormLabel>
                  <FormControl>
                    <Input placeholder={t("matrimonial.register.form.mosarContactNumberPlaceholder")} {...field} />
                  </FormControl>
                  
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="maritalStatus"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t("matrimonial.register.form.maritalStatus")}
                  </FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t("matrimonial.register.form.maritalStatusPlaceholder")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {MARITAL_STATUS.map((status) => (
                        <SelectItem key={status} value={status}>
                          {t(`matrimonial.search.${status}`)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="contact"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t("matrimonial.register.form.contact")}
                  </FormLabel>
                  <FormControl>
                    <Input placeholder={t("matrimonial.register.form.contactPlaceholder")} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t("matrimonial.register.form.email")}
                  </FormLabel>
                  <FormControl>
                    <Input placeholder={t("matrimonial.register.form.emailPlaceholder")} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="about"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t("matrimonial.register.form.about")}
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder={t("matrimonial.register.form.aboutPlaceholder")}
                        className="min-h-[100px]"
                        {...field}
                      />
                    </FormControl>
                    
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="expectations"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t("matrimonial.register.form.expectations")}
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder={t("matrimonial.register.form.expectationsPlaceholder")}
                        className="min-h-[100px]"
                        value={field.value || ''}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        name={field.name}
                        ref={field.ref}
                      />
                    </FormControl>
                    
                  </FormItem>
                )}
              />
              <FormItem>
                <div className="flex items-center gap-2.5 mb-3">
                  <div className="w-1.5 h-6 bg-gradient-to-b from-indigo-500 to-purple-600 rounded-full"></div>
                  <FormLabel className="text-base font-semibold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-700 m-0">
                    {t("matrimonial.register.form.photo")}
                  </FormLabel>
                </div>
                
                <div className="mb-3 p-3 bg-blue-50 border border-blue-100 rounded-lg">
                  <div className="flex items-center gap-2 text-blue-800">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="text-sm font-medium">You can upload multiple photos. The first photo will be used as your profile photo.</p>
                  </div>
                </div>
                
                <FormControl>
                  <div className="space-y-4">
                    <div className="border-2 border-dashed border-indigo-200 rounded-lg p-6 bg-indigo-50/50 hover:bg-indigo-50 transition-colors">
                      <div className="flex flex-col items-center justify-center gap-3">
                        <div className="p-3 rounded-full bg-indigo-100">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <div className="text-center mb-3">
                          <p className="text-sm font-bold text-indigo-900">{t("matrimonial.register.form.photoPlaceholder")}</p>
                          <div className="bg-blue-50 border border-blue-100 rounded-md p-2 mt-2">
                            <p className="text-sm text-blue-800">
                              Currently selected: {selectedPhotos.length} photos
                            </p>
                          </div>
                        </div>
                        <Input
                          type="file"
                          name="photos"
                          accept="image/*"
                          multiple
                          className="cursor-pointer max-w-xs border-2 border-dashed hover:border-primary p-2"
                          onChange={handlePhotoChange}
                        />
                      </div>
                    </div>
                    {photoPreviews.length > 0 && (
                      <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-4">
                        {photoPreviews.map((preview, index) => (
                          <div key={preview} className="relative group">
                            <img
                              src={preview}
                              alt={`Preview ${index + 1}`}
                              className={cn(
                                "w-full h-40 object-cover rounded-md transition-opacity group-hover:opacity-75",
                                index === 0 && "ring-2 ring-primary ring-offset-2"
                              )}
                            />
                            {index === 0 && (
                              <div className="absolute top-2 left-2 bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full">
                                {t("matrimonial.register.form.profilePhoto")}
                              </div>
                            )}
                            <button
                              type="button"
                              onClick={() => removePhoto(index)}
                              className="absolute top-2 right-2 bg-red-600 text-white rounded-full p-1 hover:bg-red-700"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </FormControl>
              </FormItem>
            </div>
            {/* Removed validation summary section */}
            
            <div className="flex justify-center mt-6">
              <Button
                type="submit"
                className="w-full md:w-auto bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white transition-all duration-300 shadow-md hover:shadow-lg py-6 px-8 text-lg font-medium rounded-xl"
                disabled={registerProfile.isPending || updateProfile.isPending || isSubmitting}
              >
                {registerProfile.isPending || updateProfile.isPending || isSubmitting ? (
                  <div className="flex items-center gap-2">
                    <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    {isEditing 
                      ? t("matrimonial.edit.form.updating", "Updating Profile...") 
                      : t("matrimonial.register.form.submitting")}
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    {isEditing 
                      ? t("matrimonial.edit.form.update", "Update Profile") 
                      : t("matrimonial.register.form.submit")}
                  </div>
                )}
              </Button>
            </div>
          </form>
        </Form>
        {/* Enhanced Payment Instructions Section - Only show immediately after profile creation */}
        {!isEditing && createdProfileId && (
          <div className="mt-8">
            {/* Success notification with payment call-to-action */}
            <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-xl p-6 mb-6">
              <div className="flex items-center gap-4">
                <div className="bg-green-100 p-3 rounded-full">
                  <svg className="h-8 w-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-green-800 mb-2">
                    {t("matrimonial.register.success.title", "Profile Created Successfully!")}
                  </h3>
                  <p className="text-green-700 mb-4">
                    {t("matrimonial.register.success.description", "Your matrimonial profile has been created. Complete payment to activate your profile and start receiving matches.")}
                  </p>
                  <div className="bg-white/70 p-4 rounded-lg border border-green-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Your Profile ID:</p>
                        <p className="text-2xl font-bold text-indigo-600">#{createdProfileId}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-600">Payment Amount:</p>
                        <p className="text-2xl font-bold text-green-600">₹500</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <PaymentInstructions profileId={createdProfileId} />
          </div>
        )}
      </Card>
    </motion.div>
  );
}