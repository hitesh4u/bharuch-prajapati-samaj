import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray } from "react-hook-form";
import { insertMatrimonialProfileSchema, type InsertMatrimonialProfile } from "@shared/schema";
import { z } from "zod";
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

const RequiredLabel = ({ children }: { children: React.ReactNode }) => (
  <div className="flex items-center gap-1">
    {children}
    <span className="text-red-500">*</span>
  </div>
);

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
      profileToEdit = userProfiles.find(p => p.id.toString() === editProfileId);
      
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

  // Create a custom validation schema that extends the original one with more strict requirements
  // Create a more comprehensive validation schema with all required fields
  const customMatrimonialSchema = insertMatrimonialProfileSchema.extend({
    // Personal Details
    name: z.string().min(2, "Name is required"),
    gender: z.string().min(1, "Gender is required"),
    birthDate: z.date({required_error: "Birth date is required"}),
    birthTime: z.string().min(1, "Birth time is required"),
    birthPlace: z.string().min(2, "Birth place is required"),
    height: z.string().min(1, "Height is required"),
    weight: z.string().min(1, "Weight is required"),
    bloodGroup: z.string().min(1, "Blood group is required"),
    maritalStatus: z.string().min(1, "Marital status is required"),
    
    // Contact Information
    contact: z.string().min(10, "Contact number is required"),
    email: z.string().email("Valid email is required"),
    
    // About Section
    about: z.string().min(10, "About section is required (min 10 characters)"),
    expectations: z.string().min(10, "Expectations section is required (min 10 characters)"),
    
    // Family Information
    fatherName: z.string().min(2, "Father's name is required"),
    fatherOccupation: z.string().min(2, "Father's occupation is required"),
    motherName: z.string().min(2, "Mother's name is required"),
    motherOccupation: z.string().min(2, "Mother's occupation is required"),
  });

  const form = useForm<InsertMatrimonialProfile>({
    resolver: zodResolver(customMatrimonialSchema),
    mode: "onChange", // Validate fields as they change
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

    if (files.length + selectedPhotos.length > 5) {
      toast({
        title: t("error"),
        description: t("matrimonial.register.form.maxPhotosError"),
        variant: "destructive",
      });
      event.target.value = '';
      return;
    }

    const validFiles = files.filter(file => {
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: t("error"),
          description: t("matrimonial.register.form.photoSizeError", { name: file.name }),
          variant: "destructive",
        });
        return false;
      }
      return true;
    });

    if (validFiles.length > 0) {
      const newPreviews = validFiles.map(file => URL.createObjectURL(file));
      setSelectedPhotos(prev => [...prev, ...validFiles]);
      setPhotoPreviews(prev => [...prev, ...newPreviews]);
    }
  };

  const removePhoto = (index: number) => {
    setSelectedPhotos(prev => prev.filter((_, i) => i !== index));
    setPhotoPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: InsertMatrimonialProfile) => {
    console.log("Submit function called, isEditing:", isEditing, "existingProfile:", existingProfile?.id);
    
    // First check if enough photos are selected when creating a new profile
    if (!isEditing && selectedPhotos.length < 3) {
      console.log("Photo validation failed - less than 3 photos, preventing form submission");
      toast({
        title: t("error"),
        description: t("matrimonial.register.form.photoRequired", "At least three photos are required. Please upload profile photos"),
        variant: "destructive",
      });
      setIsSubmitting(false); // Make sure to reset submission state
      return;
    }
    
    // Set the submitting state to true to show loading indicators
    setIsSubmitting(true);
    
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
      
      // For creating a new profile - final validation check
      console.log("Final photo validation check, photos count:", selectedPhotos.length);
      
      if (selectedPhotos.length < 3) {
        console.log("FINAL PHOTO VALIDATION FAILED - photos count is less than 3, strict block");
        setIsSubmitting(false);
        toast({
          title: t("error"),
          description: t("matrimonial.register.form.photoRequired", `You have uploaded ${selectedPhotos.length}/3 photos. At least three photos are required to create a profile.`),
          variant: "destructive",
        });
        return;
      }
      
      // Prepare a photos array to send with the profile data (required by server validation)
      data.photos = selectedPhotos.map(photo => URL.createObjectURL(photo));
      
      console.log("Photo validation passed - continuing with profile creation with", data.photos.length, "photos");

      // Create a new profile
      // No need to format the birthDate - it's already in the format expected by the schema
      
      // Send the data to the backend
      const profile = await registerProfile.mutateAsync(data);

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
      
      toast({
        title: t("error"),
        description: error instanceof Error ? error.message : t("matrimonial.register.error.description"),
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
              {t("matrimonial.register.form.requiredFields")}
            </div>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={(e) => {
            e.preventDefault();

            // First validate all the form fields using React Hook Form validation
            const formIsValid = form.trigger();
            
            // Add console logging to help debug validation issues
            console.log("Form fields:", Object.keys(form.getValues()));
            console.log("Validating form fields first...");
            
            formIsValid.then(isValid => {
              if (!isValid) {
                console.log("Form validation failed - required fields missing");
                // Get all errors
                const errors = form.formState.errors;
                console.log("Form errors:", errors);
                
                // Get error field names and format them for the error message
                const errorFields = Object.keys(errors)
                  .filter(field => Object.prototype.hasOwnProperty.call(errors, field))
                  .map(field => {
                    // Convert camelCase to Title Case for better readability
                    const formatted = field.replace(/([A-Z])/g, ' $1')
                      .replace(/^./, str => str.toUpperCase());
                    return formatted;
                  });
                
                const errorMessage = errorFields.length > 0 
                  ? `Please fill in these required fields: ${errorFields.join(', ')}`
                  : "Please fill in all required fields marked with *";
                
                toast({
                  title: t("error"),
                  description: t("matrimonial.register.form.requiredFieldsError", errorMessage),
                  variant: "destructive",
                });
                return;
              }
              
              // Then check photo requirement for new profiles
              if (!isEditing && selectedPhotos.length < 3) {
                console.log("Photo validation failed in form submit handler - less than 3 photos");
                toast({
                  title: t("error"),
                  description: t("matrimonial.register.form.photoRequired", `You have uploaded ${selectedPhotos.length}/3 photos. At least three photos are required to create a profile.`),
                  variant: "destructive",
                });
                return;
              }
              
              // If all validations pass, submit the form
              form.handleSubmit(onSubmit)(e);
            });
          }} className="space-y-6">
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
                        <RequiredLabel>{t("matrimonial.register.form.name")}</RequiredLabel>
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
                        <RequiredLabel>{t("matrimonial.register.form.gender")}</RequiredLabel>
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
                        <RequiredLabel>{t("matrimonial.register.form.birthDate")}</RequiredLabel>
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
                        <RequiredLabel>{t("matrimonial.register.form.birthTime")}</RequiredLabel>
                      </FormLabel>
                      <FormControl>
                        <input
                          type="time"
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="birthPlace"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <RequiredLabel>{t("matrimonial.register.form.birthPlace")}</RequiredLabel>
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
                        <RequiredLabel>{t("matrimonial.register.form.height")}</RequiredLabel>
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
                        <RequiredLabel>{t("matrimonial.register.form.weight")}</RequiredLabel>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder={t("matrimonial.register.form.weightPlaceholder")} {...field} />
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
                      <FormLabel>
                        <RequiredLabel>{t("matrimonial.register.form.bloodGroup")}</RequiredLabel>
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
                        <RequiredLabel>{t("matrimonial.register.form.fatherName")}</RequiredLabel>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder={t("matrimonial.register.form.fatherNamePlaceholder")} {...field} />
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
                      <FormLabel>
                        <RequiredLabel>{t("matrimonial.register.form.fatherOccupation")}</RequiredLabel>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder={t("matrimonial.register.form.fatherOccupationPlaceholder")} {...field} />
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
                      <FormLabel>
                        <RequiredLabel>{t("matrimonial.register.form.motherName")}</RequiredLabel>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder={t("matrimonial.register.form.motherNamePlaceholder")} {...field} />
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
                      <FormLabel>
                        <RequiredLabel>{t("matrimonial.register.form.motherOccupation")}</RequiredLabel>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder={t("matrimonial.register.form.motherOccupationPlaceholder")} {...field} />
                      </FormControl>
                      <FormMessage />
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
                                <RequiredLabel>{t("matrimonial.register.form.siblingName")}</RequiredLabel>
                              </FormLabel>
                              <FormControl>
                                <Input placeholder={t("matrimonial.register.form.siblingNamePlaceholder")} {...field} />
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
                                <RequiredLabel>{t("matrimonial.register.form.siblingOccupation")}</RequiredLabel>
                              </FormLabel>
                              <FormControl>
                                <Input placeholder={t("matrimonial.register.form.siblingOccupationPlaceholder")} {...field} />
                              </FormControl>
                              <FormMessage />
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
                    <RequiredLabel>{t("matrimonial.register.form.education")}</RequiredLabel>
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
                    <RequiredLabel>{t("matrimonial.register.form.occupation")}</RequiredLabel>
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
                    <RequiredLabel>{t("matrimonial.register.form.jobDescription")}</RequiredLabel>
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={t("matrimonial.register.form.jobDescriptionPlaceholder")}
                      className="min-h-[100px]"
                      {...field}
                    />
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
                  <FormLabel>
                    <RequiredLabel>{t("matrimonial.register.form.income")}</RequiredLabel>
                  </FormLabel>
                  <FormControl>
                    <Input placeholder={t("matrimonial.register.form.incomePlaceholder")} {...field} />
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
                  <FormLabel>
                    <RequiredLabel>{t("matrimonial.register.form.currentAddress")}</RequiredLabel>
                  </FormLabel>
                  <FormControl>
                    <Input placeholder={t("matrimonial.register.form.currentAddressPlaceholder")} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="nativePlace"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    <RequiredLabel>{t("matrimonial.register.form.nativePlace")}</RequiredLabel>
                  </FormLabel>
                  <FormControl>
                    <Input placeholder={t("matrimonial.register.form.nativePlacePlaceholder")} {...field} />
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
                  <FormLabel>
                    <RequiredLabel>{t("matrimonial.register.form.mosarPlace")}</RequiredLabel>
                  </FormLabel>
                  <FormControl>
                    <Input placeholder={t("matrimonial.register.form.mosarPlacePlaceholder")} {...field} />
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
                  <FormLabel>
                    {t("matrimonial.register.form.mosarContactName")}
                  </FormLabel>
                  <FormControl>
                    <Input placeholder={t("matrimonial.register.form.mosarContactNamePlaceholder")} {...field} />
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
                  <FormLabel>
                    {t("matrimonial.register.form.mosarContactNumber")}
                  </FormLabel>
                  <FormControl>
                    <Input placeholder={t("matrimonial.register.form.mosarContactNumberPlaceholder")} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="maritalStatus"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    <RequiredLabel>{t("matrimonial.register.form.maritalStatus")}</RequiredLabel>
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
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="contact"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    <RequiredLabel>{t("matrimonial.register.form.contact")}</RequiredLabel>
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
                    <RequiredLabel>{t("matrimonial.register.form.email")}</RequiredLabel>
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
                      <RequiredLabel>{t("matrimonial.register.form.about")}</RequiredLabel>
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder={t("matrimonial.register.form.aboutPlaceholder")}
                        className="min-h-[100px]"
                        {...field}
                      />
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
                    <FormLabel>
                      <RequiredLabel>{t("matrimonial.register.form.expectations")}</RequiredLabel>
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
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormItem>
                <div className="flex items-center gap-2.5 mb-3">
                  <div className="w-1.5 h-6 bg-gradient-to-b from-indigo-500 to-purple-600 rounded-full"></div>
                  <FormLabel className="text-base font-semibold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-700 m-0">
                    <RequiredLabel>{t("matrimonial.register.form.photo")}</RequiredLabel>
                  </FormLabel>
                </div>
                
                <div className="mb-3 p-3 bg-yellow-50 border border-yellow-100 rounded-lg">
                  <div className="flex items-center gap-2 text-yellow-800">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    <p className="text-sm font-medium">At least three photos are required. The first photo will be used as your profile photo.</p>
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
                          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-2 mt-2">
                            <p className="font-bold text-red-600 text-sm">REQUIRED: Upload at least 3 photos</p>
                            <p className={`text-sm mt-1 ${selectedPhotos.length >= 3 ? 'text-green-700 font-bold' : 'text-red-600 font-bold'}`}>
                              Currently uploaded: {selectedPhotos.length}/3 photos
                              {selectedPhotos.length >= 3 ? 
                                <span className="text-green-700"> ✓ Requirement met</span> : 
                                <span className="text-red-600"> ✗ Need {3 - selectedPhotos.length} more</span>
                              }
                            </p>
                          </div>
                        </div>
                        <Input
                          type="file"
                          name="photos"
                          accept="image/*"
                          multiple
                          required={!isEditing && selectedPhotos.length < 3}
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
            {!isEditing && (
              <div className="mt-6 p-4 border-2 border-yellow-200 bg-yellow-50 rounded-lg">
                <h4 className="font-semibold text-amber-800 mb-2 flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {t("matrimonial.register.form.validationSummary", "Validation Summary")}
                </h4>
                <ul className="list-disc pl-5 text-sm space-y-2">
                  <li className={`${Object.keys(form.formState.errors).length === 0 ? "text-green-600 font-bold" : "text-red-500 font-bold"}`}>
                    {Object.keys(form.formState.errors).length === 0 
                      ? "✓ All required fields are complete" 
                      : `✗ Please fill in all required fields marked with * (${Object.keys(form.formState.errors).length} field(s) need attention)`}
                  </li>
                  <li className={`${selectedPhotos.length >= 3 ? "text-green-600 font-bold" : "text-red-500 font-bold"}`}>
                    {selectedPhotos.length >= 3
                      ? `✓ Photo requirement met (${selectedPhotos.length}/3 uploaded)`
                      : `✗ Photo requirement not met (${selectedPhotos.length}/3 uploaded - need ${3-selectedPhotos.length} more)`}
                  </li>
                </ul>
              </div>
            )}
            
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
        {/* Payment Instructions Section - Only show immediately after profile creation */}
        {!isEditing && createdProfileId && <PaymentInstructions profileId={createdProfileId} />}
      </Card>
    </motion.div>
  );
}