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

// Validation schema for basic details only - lenient validation that shows warnings but allows submission
const basicDetailsValidation = z.object({
  name: z.string().optional().refine(val => !val || val.length >= 2, "નામ ઓછામાં ઓછા 2 અક્ષરો હોવા જોઈએ"),
  gender: z.enum(["M", "F"]).optional(),
  birthDate: z.date().optional(),
  height: z.string().optional().refine(val => !val || val.length >= 1, "ઊંચાઈ આપવી જોઈએ"),
  education: z.string().optional().refine(val => !val || val.length >= 2, "શિક્ષણ આપવું જોઈએ"),
  occupation: z.string().optional().refine(val => !val || val.length >= 2, "વ્યવસાય આપવો જોઈએ"),
  location: z.string().optional().refine(val => !val || val.length >= 2, "સ્થાન આપવું જોઈએ"),
  contact: z.string().optional().refine(val => !val || (val.length >= 10 && val.length <= 15), "સંપર્ક નંબર 10-15 અંકો હોવા જોઈએ"),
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

export default function GujaratiRegistrationForm() {
  const { toast } = useToast();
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
  
  // Fetch user's matrimonial profile if they are logged in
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
    enabled: isUserLoggedIn,
  });

  // Check if there's an existing profile and set the editing state
  useEffect(() => {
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
        title: "સફળતા",
        description: "પ્રોફાઇલ સફળતાપૂર્વક બનાવવામાં આવી",
      });
      form.reset();
    },
    onError: (error) => {
      console.error("Profile creation failed:", error);
      toast({
        title: "ભૂલ",
        description: error instanceof Error ? error.message : "પ્રોફાઇલ બનાવવામાં નિષ્ફળ",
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
        title: "પ્રોફાઇલ અપડેટ થઈ",
        description: "તમારી પ્રોફાઇલ સફળતાપૂર્વક અપડેટ કરવામાં આવી છે",
      });
    },
    onError: (error) => {
      console.error("Profile update failed:", error);
      toast({
        title: "અપડેટ નિષ્ફળ",
        description: error instanceof Error ? error.message : "તમારી પ્રોફાઇલ અપડેટ કરવામાં નિષ્ફળતા. કૃપા કરીને ફરી પ્રયાસ કરો.",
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

    if (files.length + selectedPhotos.length > 5) {
      toast({
        title: "ભૂલ",
        description: "મહત્તમ 5 ફોટા મંજૂર છે",
        variant: "destructive",
      });
      event.target.value = '';
      return;
    }

    const validFiles = files.filter(file => {
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "ભૂલ",
          description: `ફોટો ${file.name} 5MB મર્યાદાથી વધારે છે`,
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

  const onSubmit = async (data: any) => {
    console.log("Submit function called, isEditing:", isEditing, "existingProfile:", existingProfile?.id);
    console.log("Validation data:", data);
    console.log("Form data:", form.getValues());
    console.log("Form errors:", form.formState.errors);
    console.log("Form is valid:", form.formState.isValid);
    console.log("Number of photos:", selectedPhotos.length);
    console.log("User in state:", user);
    
    // Check if user is authenticated
    if (!user || !user.id) {
      toast({
        title: "સત્ર ની ભૂલ",
        description: "તમારી સત્ર સમાપ્ત થઈ ગઈ છે. કૃપા કરીને ફરીથી લોગિન કરો અને ફરીથી પ્રયાસ કરો.",
        variant: "destructive",
      });
      return;
    }
    
    // Set the submitting state to true to show loading indicators
    setIsSubmitting(true);
    
    // Show a toast notification that form submission is in progress
    toast({
      title: "પ્રોફાઇલ બનાવી રહ્યા છીએ...",
      description: "કૃપા કરીને રાહ જુઓ જ્યારે તમારી પ્રોફાઇલ બની રહી છે.",
    });
    
    try {
      // For editing an existing profile
      if (isEditing && existingProfile) {
        console.log("Attempting to update profile with ID:", existingProfile.id);
        console.log("Update payload:", JSON.stringify(data, null, 2));
        
        // Show toast notification that update is in progress
        toast({
          title: "પ્રોફાઇલ અપડેટ કરી રહ્યા છીએ...",
          description: "કૃપા કરીને રાહ જુઓ જ્યારે તમારી પ્રોફાઇલ અપડેટ થઈ રહી છે.",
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
            title: "પ્રોફાઇલ અપડેટ થઈ",
            description: "તમારી પ્રોફાઇલ સફળતાપૂર્વક અપડેટ કરવામાં આવી છે.",
          });
        } catch (error) {
          console.error("Error updating profile:", error);
          setIsSubmitting(false);
          toast({
            title: "ભૂલ",
            description: error instanceof Error ? error.message : "પ્રોફાઇલ અપડેટ કરવામાં નિષ્ફળ",
            variant: "destructive",
          });
          return;
        }
        
        // Only check for photos if new ones were added
        if (selectedPhotos.length > 0) {
          let uploadSuccesses = 0;
          let uploadFailures = 0;
          
          // Upload photos to the updated profile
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
              title: "આંશિક ફોટો અપલોડ",
              description: `${uploadSuccesses} ફોટા સફળતાપૂર્વક અપલોડ થયા, ${uploadFailures} નિષ્ફળ.`,
              variant: "destructive",
            });
          } else if (uploadSuccesses > 0) {
            toast({
              title: "ફોટા અપલોડ થયા",
              description: `સફળતાપૂર્વક ${uploadSuccesses} નવા ફોટા અપલોડ કર્યા.`,
            });
          }
          
          // Clear the photo selection
          setSelectedPhotos([]);
          setPhotoPreviews([]);
        }
      } else {
        // For creating a new profile
        // No photo validation at all - allow submission without photos
        
        // Create the profile first
        try {
          const createdProfile = await registerProfile.mutateAsync(data);
          console.log("Profile created successfully:", createdProfile);
          
          // Save the profile ID for photo upload
          const profileId = createdProfile.id;
          setCreatedProfileId(profileId);
          
          // Upload photos
          if (selectedPhotos.length > 0) {
            console.log(`Uploading ${selectedPhotos.length} photos to profile ${profileId}`);
            
            // Since uploading happens asynchronously after profile creation,
            // we can update the submitting state and still have the uploading indicator
            setIsSubmitting(false);
            
            // Show a toast that photos are being uploaded
            toast({
              title: "ફોટા અપલોડ કરી રહ્યા છીએ",
              description: "તમારી પ્રોફાઇલ બની ગઈ છે, હવે ફોટા અપલોડ થઈ રહ્યા છે...",
            });
            
            // Upload each photo, marking the first one as the profile photo
            let uploadSuccesses = 0;
            let uploadFailures = 0;
            
            const uploadPhoto = async (photo: File, isProfilePhoto: boolean) => {
              const formData = new FormData();
              formData.append('photo', photo);
              formData.append('isProfilePhoto', isProfilePhoto ? 'true' : 'false');
              
              try {
                const response = await fetch(`/api/matrimonial/profiles/${profileId}/photo`, {
                  method: 'POST',
                  body: formData,
                });
                
                if (response.ok) {
                  uploadSuccesses++;
                  return true;
                } else {
                  console.error('Failed to upload photo:', await response.text());
                  uploadFailures++;
                  return false;
                }
              } catch (error) {
                console.error('Error uploading photo:', error);
                uploadFailures++;
                return false;
              }
            };
            
            // Upload each photo
            for (let i = 0; i < selectedPhotos.length; i++) {
              await uploadPhoto(selectedPhotos[i], i === 0);
            }
            
            // Show feedback about uploads
            if (uploadFailures > 0) {
              toast({
                title: "આંશિક ફોટો અપલોડ",
                description: `${uploadSuccesses} ફોટા સફળતાપૂર્વક અપલોડ થયા, ${uploadFailures} નિષ્ફળ.`,
                variant: "destructive",
              });
            } else {
              toast({
                title: "પ્રોફાઇલ તૈયાર છે",
                description: "તમારી પ્રોફાઇલ સફળતાપૂર્વક બનાવવામાં આવી છે અને બધા ફોટા અપલોડ થયા છે.",
              });
            }
            
            // Clear the photo selection
            setSelectedPhotos([]);
            setPhotoPreviews([]);
          }
          
        } catch (error) {
          console.error("Failed to create profile:", error);
          setIsSubmitting(false);
          
          // Extract and show more specific error messages
          let errorMessage = "પ્રોફાઇલ બનાવવામાં નિષ્ફળ";
          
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
                    errorMessage = "તમે પહેલાથી જ એક પ્રોફાઇલ બનાવી છે. તમે તમારી વર્તમાન પ્રોફાઇલ સંપાદિત કરી શકો છો.";
                  } else if (errorMessage.includes("must be logged in")) {
                    errorMessage = "તમારે પ્રોફાઇલ બનાવવા માટે લૉગ ઇન કરવું આવશ્યક છે.";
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
            title: "ભૂલ",
            description: errorMessage,
            variant: "destructive",
          });
          
          return;
        }
      }
    } catch (error) {
      console.error("Error in form submission:", error);
      setIsSubmitting(false);
      toast({
        title: "ભૂલ",
        description: "ફોર્મ સબમિટ કરવામાં ભૂલ આવી. કૃપા કરીને ફરી પ્રયાસ કરો.",
        variant: "destructive",
      });
    }
  };

  // Otherwise, render the registration form
  return (
    <div className="space-y-6">
      {/* Show the progress indicator and floating widget */}
      <ProfileCompletionProgress profile={form.watch()} />
      <FloatingProgressWidget profile={form.watch()} />

      {/* Main form */}
      <Card className="p-4 md:p-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            {/* Removed text about required fields */}
            
            {/* Basic Information Section */}
            <div className="space-y-4">
              <div className="border-b pb-2">
                <h3 className="text-lg font-medium text-indigo-900">
                  મૂળભૂત માહિતી
                </h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        પૂરું નામ
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="તમારું પૂરું નામ દાખલ કરો" {...field} />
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
                        જાતિ
                      </FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="તમારી જાતિ પસંદ કરો" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="M">
                            પુરુષ
                          </SelectItem>
                          <SelectItem value="F">
                            સ્ત્રી
                          </SelectItem>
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
                        જન્મ તારીખ
                      </FormLabel>
                      <div className="flex-grow">
                        <DatePicker
                          selected={field.value}
                          onChange={(date: Date | null) => {
                            if (date) {
                              field.onChange(date);
                            }
                          }}
                          dateFormat="yyyy-MM-dd"
                          showMonthDropdown
                          showYearDropdown
                          dropdownMode="select"
                          maxDate={maxDate}
                          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          placeholderText="તમારી જન્મ તારીખ પસંદ કરો"
                        />
                      </div>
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
                        જન્મ સમય
                      </FormLabel>
                      <div className="mt-1">
                        <Input 
                          type="time" 
                          {...field} 
                          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        />
                      </div>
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
                        જન્મ સ્થળ
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="તમારું જન્મ સ્થળ દાખલ કરો" {...field} />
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
                        ઊંચાઈ
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="તમારી ઊંચાઈ સેમીમાં દાખલ કરો" {...field} />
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
                        વજન
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="તમારું વજન કિલોગ્રામમાં દાખલ કરો" {...field} />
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
                        રક્તજૂથ
                      </FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="તમારું રક્તજૂથ પસંદ કરો" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((group) => (
                            <SelectItem key={group} value={group}>
                              {group}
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
                  name="isVegetarian"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">શાકાહારી</FormLabel>
                        <FormDescription>
                          ખોરાકની પસંદગી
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
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">મંગળ</FormLabel>
                        <FormDescription>
                          શું તમારી જન્મકુંડળીમાં મંગળ છે?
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
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">શનિ</FormLabel>
                        <FormDescription>
                          શું તમારી જન્મકુંડળીમાં શનિ છે?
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

            {/* Family Information Section */}
            <div className="space-y-4">
              <div className="border-b pb-2">
                <h3 className="text-lg font-medium text-indigo-900">
                  પરિવારની માહિતી
                </h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="fatherName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        પિતાનું નામ
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="તમારા પિતાનું નામ દાખલ કરો" {...field} />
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
                        પિતાનો વ્યવસાય
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="તમારા પિતાનો વ્યવસાય દાખલ કરો" {...field} />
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
                        માતાનું નામ
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="તમારી માતાનું નામ દાખલ કરો" {...field} />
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
                        માતાનો વ્યવસાય
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="તમારી માતાનો વ્યવસાય દાખલ કરો" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              {/* Siblings Section */}
              <div className="mt-6">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-base font-medium text-indigo-900">ભાઈ-બહેન</h4>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => 
                      append({ 
                        name: '', 
                        occupation: '', 
                        isMarried: false 
                      })
                    }
                    className="flex items-center gap-1"
                  >
                    <Plus className="h-4 w-4" />
                    ભાઈ-બહેન ઉમેરો
                  </Button>
                </div>
                
                <div className="space-y-4">
                  {fields.map((field, index) => (
                    <div key={field.id} className="p-4 border rounded-md bg-slate-50">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name={`siblings.${index}.name`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                ભાઈ-બહેનનું નામ
                              </FormLabel>
                              <FormControl>
                                <Input placeholder="ભાઈ-બહેનનું નામ દાખલ કરો" {...field} />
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
                                ભાઈ-બહેનનો વ્યવસાય
                              </FormLabel>
                              <FormControl>
                                <Input placeholder="ભાઈ-બહેનનો વ્યવસાય દાખલ કરો" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`siblings.${index}.isMarried`}
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                              <div className="space-y-0.5">
                                <FormLabel className="text-base">ભાઈ-બહેનની લગ્ન સ્થિતિ</FormLabel>
                                <FormDescription>
                                  પરિણીત છે?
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
                      <div className="mt-2 flex justify-end">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => remove(index)}
                          className="text-destructive hover:bg-destructive hover:text-destructive-foreground"
                        >
                          <Trash2 className="mr-1 h-4 w-4" />
                          દૂર કરો
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            {/* Career Information */}
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="education"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                    શિક્ષણ
                    </FormLabel>
                    <FormControl>
                    <Input placeholder="તમારી શૈક્ષણિક લાયકાત દાખલ કરો" {...field} />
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
                    વ્યવસાય
                    </FormLabel>
                    <FormControl>
                    <Input placeholder="તમારો વ્યવસાય દાખલ કરો" {...field} />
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
                    નોકરી/ધંધાની વિગત
                    </FormLabel>
                    <FormControl>
                      <Textarea 
                        {...field} 
                        className="h-24"
                        placeholder="તમારી નોકરી અથવા ધંધાની વિગત દાખલ કરો"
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
                    વાર્ષિક આવક
                    </FormLabel>
                    <FormControl>
                    <Input placeholder="તમારી વાર્ષિક આવક દાખલ કરો" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="currentAddress"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                    હાલનું સરનામું
                    </FormLabel>
                    <FormControl>
                    <Input placeholder="તમારું હાલનું સરનામું દાખલ કરો" {...field} />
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
                    મૂળ સ્થળ
                    </FormLabel>
                    <FormControl>
                    <Input placeholder="તમારું મૂળ સ્થળ દાખલ કરો" {...field} />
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
                    મોસાળ
                    </FormLabel>
                    <FormControl>
                    <Input placeholder="તમારા મોસાળનું નામ દાખલ કરો" {...field} />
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
                    મોસાળના સંપર્ક વ્યક્તિનું નામ
                    </FormLabel>
                    <FormControl>
                    <Input placeholder="મોસાળના સંપર્ક વ્યક્તિનું નામ દાખલ કરો" {...field} />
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
                    મોસાળના સંપર્ક વ્યક્તિનો નંબર
                    </FormLabel>
                    <FormControl>
                    <Input placeholder="મોસાળના સંપર્ક વ્યક્તિનો નંબર દાખલ કરો" {...field} />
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
                    વૈવાહિક સ્થિતિ
                    </FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="તમારી વૈવાહિક સ્થિતિ પસંદ કરો" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="single">અપરિણીત</SelectItem>
                        <SelectItem value="divorced">છૂટાછેડા લીધેલ</SelectItem>
                        <SelectItem value="widowed">વિધુર/વિધવા</SelectItem>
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
                    સંપર્ક નંબર
                    </FormLabel>
                    <FormControl>
                    <Input placeholder="તમારો સંપર્ક નંબર દાખલ કરો" {...field} />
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
                    ઈમેલ એડ્રેસ
                    </FormLabel>
                    <FormControl>
                    <Input placeholder="તમારું ઈમેલ એડ્રેસ દાખલ કરો" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {/* About and Expectations */}
              <div className="grid grid-cols-1 gap-4">
                <FormField
                  control={form.control}
                  name="about"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                      તમારા વિશે
                      </FormLabel>
                      <FormControl>
                        <Textarea 
                          {...field} 
                          className="h-32"
                          placeholder="તમારા વિશે જણાવો"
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
                      જીવનસાથી માટેની અપેક્ષાઓ
                      </FormLabel>
                      <FormControl>
                        <Textarea 
                          {...field}
                          className="h-32"
                          placeholder="તમારા જીવનસાથી પાસેથી તમારી અપેક્ષાઓ જણાવો"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              {/* Photo Upload Section */}
              <div className="space-y-2">
                <FormField
                  control={form.control}
                  name="photos"
                  render={() => (
                    <FormItem>
                      <FormLabel>
                      પ્રોફાઇલ ફોટો
                      </FormLabel>
                      <div className="mt-1">
                        <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-md p-6">
                          <div className="flex flex-col items-center">
                            {selectedPhotos.length === 0 ? (
                              <>
                                <div className="text-center">
                                  {/* Photo Icon */}
                                  <div className="mx-auto h-12 w-12 text-gray-400 mb-2">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                                    </svg>
                                  </div>
                                  <p className="text-sm font-medium text-indigo-900">તમારા ફોટા અપલોડ કરો</p>
                                  <p className="text-xs text-gray-500 mt-1">(મહત્તમ 5 ફોટા, પ્રત્યેક 5MB)</p>
                                </div>
                                <label htmlFor="file-upload" className="mt-2 cursor-pointer bg-white rounded-md font-medium text-indigo-600 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500">
                                  <span className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                                    <Plus className="h-4 w-4 mr-1" /> ફાઇલો પસંદ કરો
                                  </span>
                                  <input
                                    id="file-upload"
                                    name="file-upload"
                                    type="file"
                                    className="sr-only"
                                    multiple
                                    accept="image/*"
                                    onChange={handlePhotoChange}
                                  />
                                </label>
                              </>
                            ) : (
                              <div className="w-full">
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                                  {photoPreviews.map((preview, index) => (
                                    <div key={index} className="relative group">
                                      <Dialog
                                        open={isPreviewOpen && previewIndex === index}
                                        onOpenChange={() => setIsPreviewOpen(false)}
                                      >
                                        <DialogTrigger asChild>
                                          <div 
                                            className="relative aspect-square overflow-hidden rounded-md cursor-pointer"
                                            onClick={() => {
                                              setPreviewIndex(index);
                                              setIsPreviewOpen(true);
                                            }}
                                          >
                                            <img
                                              src={preview}
                                              alt={`Preview ${index + 1}`}
                                              className="w-full h-full object-cover"
                                            />
                                            {index === 0 && (
                                              <div className="absolute bottom-0 left-0 right-0 bg-indigo-600 text-white text-xs px-2 py-1 text-center">
                                                પ્રોફાઇલ ફોટો
                                              </div>
                                            )}
                                          </div>
                                        </DialogTrigger>
                                        <DialogContent className="sm:max-w-lg">
                                          <DialogHeader>
                                            <DialogTitle>Photo Preview</DialogTitle>
                                          </DialogHeader>
                                          <div className="max-h-[70vh] overflow-auto">
                                            <img
                                              src={preview}
                                              alt={`Preview ${index + 1}`}
                                              className="w-full h-auto"
                                            />
                                          </div>
                                        </DialogContent>
                                      </Dialog>
                                      
                                      <button
                                        type="button"
                                        onClick={() => removePhoto(index)}
                                        className="absolute top-1 right-1 bg-white rounded-full p-1 shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
                                      >
                                        <X className="h-4 w-4 text-red-500" />
                                      </button>
                                    </div>
                                  ))}
                                </div>
                                
                                <div className="flex items-center justify-between">
                                  <p className="text-sm text-gray-500">
                                    {selectedPhotos.length === 1
                                      ? "1 ફોટો પસંદ કરેલ છે"
                                      : `${selectedPhotos.length} ફોટા પસંદ કરેલ છે`} (મહત્તમ 5)
                                  </p>
                                  <label htmlFor="add-more-photos" className="cursor-pointer">
                                    <span className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200">
                                      <Plus className="h-3 w-3 mr-1" /> વધુ ઉમેરો
                                    </span>
                                    <input
                                      id="add-more-photos"
                                      type="file"
                                      className="sr-only"
                                      multiple
                                      accept="image/*"
                                      onChange={handlePhotoChange}
                                    />
                                  </label>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      {selectedPhotos.length === 0 && <FormMessage />}
                    </FormItem>
                  )}
                />
              </div>
              
              <div className="pt-4 flex justify-end">
                <Button
                  type="submit"
                  className="w-full md:w-auto px-6"
                  disabled={isSubmitting || registerProfile.isPending || updateProfile.isPending}
                >
                  {isSubmitting || registerProfile.isPending || updateProfile.isPending 
                      ? "પ્રોફાઇલ બનાવી રહ્યા છીએ..."
                      : isEditing 
                          ? "પ્રોફાઇલ અપડેટ કરો" 
                          : "પ્રોફાઇલ બનાવો"}
                </Button>
              </div>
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
                    પ્રોફાઇલ સફળતાપૂર્વક બનાવવામાં આવી!
                  </h3>
                  <p className="text-green-700 mb-4">
                    તમારી પ્રોફાઇલ બનાવવામાં આવી છે. તમારી પ્રોફાઇલ સક્રિય કરવા અને મેચ મેળવવા માટે પેમેન્ટ પૂર્ણ કરો.
                  </p>
                  <div className="bg-white/70 p-4 rounded-lg border border-green-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">તમારી પ્રોફાઇલ ID:</p>
                        <p className="text-2xl font-bold text-indigo-600">#{createdProfileId}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-600">પેમેન્ટ રકમ:</p>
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
    </div>
  );
}