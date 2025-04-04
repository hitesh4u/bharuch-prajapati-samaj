import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray } from "react-hook-form";
import { 
  insertMatrimonialProfileSchema, 
  type InsertMatrimonialProfile, 
  type MatrimonialProfile
} from "@shared/schema";
import { User, Briefcase, Users, Phone, Image, Upload, X, Plus, Trash2 } from "lucide-react";
import React, { useState } from "react";

interface Sibling {
  name: string;
  occupation: string;
  isMarried: boolean;
}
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
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";
import { Input } from "@/components/ui/input";
import DatePicker from "react-datepicker";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import "react-datepicker/dist/react-datepicker.css";

const MARITAL_STATUS = ["single", "divorced", "widowed"];
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

interface EditProfileFormProps {
  profile: MatrimonialProfile;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function EditProfileForm({ profile, open, onOpenChange }: EditProfileFormProps) {
  const { toast } = useToast();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("basic");

  // Prepare siblings data for the form
  const initialSiblings = profile.siblings 
    ? (profile.siblings as Sibling[]).map(sibling => ({
        name: sibling.name || '',
        occupation: sibling.occupation || '',
        isMarried: sibling.isMarried || false
      }))
    : [];

  // Initialize form with profile data
  const form = useForm<InsertMatrimonialProfile>({
    resolver: zodResolver(insertMatrimonialProfileSchema),
    defaultValues: {
      name: profile.name || "",
      gender: profile.gender || "M",
      birthDate: profile.birthDate ? new Date(profile.birthDate) : new Date(),
      birthTime: profile.birthTime || "12:00",
      birthPlace: profile.birthPlace || "",
      height: profile.height || "",
      weight: profile.weight || "",
      bloodGroup: profile.bloodGroup || "",
      isVegetarian: profile.isVegetarian === undefined ? true : Boolean(profile.isVegetarian),
      isMangar: profile.isMangar === undefined ? false : Boolean(profile.isMangar),
      isSani: profile.isSani === undefined ? false : Boolean(profile.isSani),
      education: profile.education || "",
      occupation: profile.occupation || "",
      jobDescription: profile.jobDescription || "",
      income: profile.income || "",
      location: profile.location || "",
      nativePlace: profile.nativePlace || "",
      mosarPlace: profile.mosarPlace || "",
      maritalStatus: profile.maritalStatus || "single",
      about: profile.about || "",
      expectations: profile.expectations || "",
      contact: profile.contact || "",
      email: profile.email || "",
      fatherName: profile.fatherName || "",
      fatherOccupation: profile.fatherOccupation || "",
      motherName: profile.motherName || "",
      motherOccupation: profile.motherOccupation || "",
      siblings: initialSiblings,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "siblings",
  });

  const updateProfile = useMutation({
    mutationFn: async (data: InsertMatrimonialProfile) => {
      const res = await apiRequest("PATCH", `/api/matrimonial/profiles/${profile.id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/matrimonial/profiles/admin/all"] });
      queryClient.invalidateQueries({ queryKey: ["/api/matrimonial/profiles/search"] });
      toast({
        title: "Profile Updated",
        description: "Matrimonial profile has been updated successfully",
      });
      onOpenChange(false);
    },
    onError: (error) => {
      console.error("Profile update error:", error);
      toast({
        title: "Update Failed",
        description: "Failed to update matrimonial profile",
        variant: "destructive",
      });
    },
  });

  const [selectedPhotos, setSelectedPhotos] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const [existingPhotos, setExistingPhotos] = useState<string[]>(
    profile.photos || (profile.profilePhoto ? [profile.profilePhoto] : [])
  );

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setSelectedPhotos(prev => [...prev, ...files]);
      
      // Create previews for the newly selected photos
      files.forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPhotoPreviews(prev => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removePhoto = (index: number) => {
    setSelectedPhotos(prev => prev.filter((_, i) => i !== index));
    setPhotoPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const removeExistingPhoto = async (photoUrl: string) => {
    try {
      // Only remove from UI for now - we'll handle the actual removal during form submission
      setExistingPhotos(prev => prev.filter(url => url !== photoUrl));
    } catch (error) {
      console.error("Error removing photo:", error);
      toast({
        title: "Error",
        description: "Failed to remove photo",
        variant: "destructive",
      });
    }
  };

  const onSubmit = async (data: InsertMatrimonialProfile) => {
    try {
      // First update the profile data
      const updatedProfile = await updateProfile.mutateAsync(data);
      
      if (updatedProfile.id) {
        // Handle removed photos (not implemented on server yet)
        
        // Upload new photos
        if (selectedPhotos.length > 0) {
          for (let i = 0; i < selectedPhotos.length; i++) {
            const photoFormData = new FormData();
            photoFormData.append('photo', selectedPhotos[i]);
            photoFormData.append('isProfilePhoto', 'false');
            
            try {
              const photoRes = await fetch(`/api/matrimonial/profiles/${profile.id}/photo`, {
                method: 'POST',
                body: photoFormData,
              });
              
              if (!photoRes.ok) {
                // Handle error response - try to get the error message first
                let errorText = '';
                try {
                  // Try to parse as JSON first
                  const errorJson = await photoRes.json();
                  errorText = errorJson.error || 'Unknown error';
                } catch (parseError) {
                  // If not JSON, get as text
                  const textResponse = await photoRes.text();
                  // If it looks like HTML, provide a generic message
                  if (textResponse.startsWith('<!DOCTYPE') || textResponse.includes('<html')) {
                    errorText = 'Server error occurred';
                  } else {
                    errorText = textResponse;
                  }
                }
                console.error(`Photo ${i} upload error:`, errorText);
                throw new Error(`Failed to upload photo ${i+1}`);
              }
              
              // Don't try to parse the response body as JSON
              // Just confirm success without reading the body stream again
              console.log(`Photo ${i+1} uploaded successfully`);
            } catch (photoError) {
              console.error(`Error uploading photo ${i}:`, photoError);
              toast({
                title: "Warning",
                description: `One or more photos failed to upload but profile data was saved`,
                variant: "destructive",
              });
            }
          }
        }
        
        // Clear photo selections after upload
        setSelectedPhotos([]);
        setPhotoPreviews([]);
      }
    } catch (error) {
      console.error("Profile update error:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update profile",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">Edit Matrimonial Profile</DialogTitle>
          <DialogDescription>
            Update profile details for {profile.name}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid grid-cols-5 mb-4 p-1 bg-gradient-to-r from-blue-50 via-purple-50 to-pink-50 rounded-lg shadow-sm">
                <TabsTrigger 
                  value="basic"
                  className="flex gap-1.5 items-center relative overflow-hidden transition-all duration-300 hover:shadow-md data-[state=active]:bg-gradient-to-br data-[state=active]:from-blue-500 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg"
                >
                  <User className="h-4 w-4 transition-transform duration-300 group-hover:scale-110 mr-1" />
                  {t("matrimonial.register.form.basicInformation")} (Basic Info)
                </TabsTrigger>
                <TabsTrigger 
                  value="career"
                  className="flex gap-1.5 items-center relative overflow-hidden transition-all duration-300 hover:shadow-md data-[state=active]:bg-gradient-to-br data-[state=active]:from-indigo-500 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-lg"
                >
                  <Briefcase className="h-4 w-4 transition-transform duration-300 group-hover:scale-110 mr-1" />
                  {t("education")} / {t("occupation")}
                </TabsTrigger>
                <TabsTrigger 
                  value="family"
                  className="flex gap-1.5 items-center relative overflow-hidden transition-all duration-300 hover:shadow-md data-[state=active]:bg-gradient-to-br data-[state=active]:from-purple-500 data-[state=active]:to-pink-600 data-[state=active]:text-white data-[state=active]:shadow-lg"
                >
                  <Users className="h-4 w-4 transition-transform duration-300 group-hover:scale-110 mr-1" />
                  {t("matrimonial.register.form.familyInformation")}
                </TabsTrigger>
                <TabsTrigger 
                  value="contact"
                  className="flex gap-1.5 items-center relative overflow-hidden transition-all duration-300 hover:shadow-md data-[state=active]:bg-gradient-to-br data-[state=active]:from-pink-500 data-[state=active]:to-rose-600 data-[state=active]:text-white data-[state=active]:shadow-lg"
                >
                  <Phone className="h-4 w-4 transition-transform duration-300 group-hover:scale-110 mr-1" />
                  {t("contactInfo")}
                </TabsTrigger>
                <TabsTrigger 
                  value="photos"
                  className="flex gap-1.5 items-center relative overflow-hidden transition-all duration-300 hover:shadow-md data-[state=active]:bg-gradient-to-br data-[state=active]:from-green-500 data-[state=active]:to-emerald-600 data-[state=active]:text-white data-[state=active]:shadow-lg"
                >
                  <Image className="h-4 w-4 transition-transform duration-300 group-hover:scale-110 mr-1" />
                  Photos
                </TabsTrigger>
              </TabsList>

              {/* Basic Information */}
              <TabsContent value="basic" className="space-y-4">
                <Card className="p-4">
                  <h3 className="text-lg font-medium mb-4">{t("matrimonial.register.form.basicInformation")} (Basic Information)</h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t("matrimonial.register.form.name")} (Full Name)</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter full name" {...field} />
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
                          <FormLabel>{t("matrimonial.register.form.gender")} (Gender)</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select gender" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="M">Male</SelectItem>
                              <SelectItem value="F">Female</SelectItem>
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
                          <FormLabel>{t("matrimonial.register.form.birthDate")} (Birth Date)</FormLabel>
                          <FormControl>
                            <DatePicker
                              selected={field.value ? new Date(field.value) : null}
                              onChange={(date: Date | null) => {
                                if (date) {
                                  field.onChange(format(date, 'yyyy-MM-dd'));
                                }
                              }}
                              showMonthDropdown
                              showYearDropdown
                              dropdownMode="select"
                              placeholderText="Select birth date"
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
                          <FormLabel>Birth Time</FormLabel>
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
                          <FormLabel>Birth Place</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter birth place" {...field} />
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
                          <FormLabel>Height</FormLabel>
                          <FormControl>
                            <Input placeholder="Example: 5'10&quot;" {...field} />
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
                          <FormLabel>Weight</FormLabel>
                          <FormControl>
                            <Input placeholder="Example: 70 kg" {...field} />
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
                          <FormLabel>Blood Group</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select blood group" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {BLOOD_GROUPS.map(bg => (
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
                      name="maritalStatus"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Marital Status</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select marital status" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {MARITAL_STATUS.map(status => (
                                <SelectItem key={status} value={status}>
                                  {status.charAt(0).toUpperCase() + status.slice(1)}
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
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">Vegetarian</FormLabel>
                            <FormDescription>
                              Dietary preference of the person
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
                </Card>

                <Card className="p-4">
                  <h3 className="text-lg font-medium mb-4">{t("matrimonial.register.form.mangal")} / {t("matrimonial.register.form.shani")} (Astrological Information)</h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="isMangar"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">Manglik Status</FormLabel>
                            <FormDescription>
                              Mangal dosha in horoscope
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
                            <FormLabel className="text-base">Shani Status</FormLabel>
                            <FormDescription>
                              Shani dosha in horoscope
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
                </Card>

                <Card className="p-4">
                  <h3 className="text-lg font-medium mb-4">Additional Details</h3>
                  <div className="space-y-4">
                    <FormField
                      control={form.control}
                      name="about"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>About</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Brief description about the person" 
                              className="min-h-20"
                              {...field}
                              value={field.value || ""}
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
                          <FormLabel>Partner Expectations</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Expectations from a life partner" 
                              className="min-h-20"
                              {...field}
                              value={field.value || ""}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </Card>
              </TabsContent>

              {/* Career/Education Information */}
              <TabsContent value="career" className="space-y-4">
                <Card className="p-4">
                  <h3 className="text-lg font-medium mb-4">{t("education")} / {t("occupation")} (Career Information)</h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="education"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Education</FormLabel>
                          <FormControl>
                            <Input placeholder="Highest education qualification" {...field} />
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
                          <FormLabel>Occupation</FormLabel>
                          <FormControl>
                            <Input placeholder="Current occupation" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="jobDescription"
                      render={({ field }) => (
                        <FormItem className="md:col-span-2">
                          <FormLabel>Job Description</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Detailed job or business description" 
                              className="min-h-20"
                              {...field}
                              value={field.value || ""}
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
                          <FormLabel>Annual Income</FormLabel>
                          <FormControl>
                            <Input placeholder="Annual income range" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </Card>
              </TabsContent>

              {/* Family Details */}
              <TabsContent value="family" className="space-y-4">
                <Card className="p-4">
                  <h3 className="text-lg font-medium mb-4">{t("matrimonial.register.form.familyInformation")} (Family Information)</h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="fatherName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Father's Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Father's full name" {...field} />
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
                          <FormLabel>Father's Occupation</FormLabel>
                          <FormControl>
                            <Input placeholder="Father's occupation" {...field} />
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
                          <FormLabel>Mother's Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Mother's full name" {...field} />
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
                          <FormLabel>Mother's Occupation</FormLabel>
                          <FormControl>
                            <Input placeholder="Mother's occupation" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </Card>

                <Card className="p-4">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-medium">Siblings Information</h3>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => append({ name: "", occupation: "", isMarried: false })}
                    >
                      <Plus className="mr-2 h-4 w-4" /> Add Sibling
                    </Button>
                  </div>
                  
                  {fields.length === 0 ? (
                    <div className="text-center py-4 text-muted-foreground">
                      No siblings added. Click the button above to add siblings.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {fields.map((field, index) => (
                        <div key={field.id} className="p-4 border rounded-md relative">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute top-2 right-2 h-6 w-6"
                            onClick={() => remove(index)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                          
                          <div className="grid gap-4 md:grid-cols-2 pt-2">
                            <FormField
                              control={form.control}
                              name={`siblings.${index}.name`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Name</FormLabel>
                                  <FormControl>
                                    <Input placeholder="Sibling's name" {...field} />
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
                                  <FormLabel>Occupation</FormLabel>
                                  <FormControl>
                                    <Input placeholder="Sibling's occupation" {...field} />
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
                                  <FormLabel>Marital Status</FormLabel>
                                  <FormControl>
                                    <Switch
                                      checked={field.value}
                                      onCheckedChange={field.onChange}
                                    />
                                  </FormControl>
                                  <FormDescription className="text-xs">
                                    {field.value ? "Married" : "Unmarried"}
                                  </FormDescription>
                                </FormItem>
                              )}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              </TabsContent>

              {/* Location and Contact Information */}
              <TabsContent value="contact" className="space-y-4">
                <Card className="p-4">
                  <h3 className="text-lg font-medium mb-4">{t("currentAddress.title")} / {t("nativeAddress.title")} (Location Information)</h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="location"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Current Location</FormLabel>
                          <FormControl>
                            <Input placeholder="City/Town of current residence" {...field} />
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
                          <FormLabel>Native Place</FormLabel>
                          <FormControl>
                            <Input placeholder="Family's native place" {...field} />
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
                          <FormLabel>Mosar Place</FormLabel>
                          <FormControl>
                            <Input placeholder="Mother's native place" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </Card>

                <Card className="p-4">
                  <h3 className="text-lg font-medium mb-4">{t("contactInfo")} (Contact Information)</h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="contact"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Contact Number</FormLabel>
                          <FormControl>
                            <Input placeholder="Mobile phone number" {...field} />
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
                          <FormLabel>Email Address</FormLabel>
                          <FormControl>
                            <Input placeholder="Email address" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </Card>
              </TabsContent>

              {/* Photos Tab */}
              <TabsContent value="photos" className="space-y-4">
                <Card className="p-4">
                  <h3 className="text-lg font-medium mb-4">Profile Photos</h3>
                  
                  {/* Existing Photos Section */}
                  {existingPhotos.length > 0 && (
                    <div className="mb-6">
                      <h4 className="text-md font-medium mb-2">Current Photos</h4>
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {existingPhotos.map((photoUrl, index) => (
                          <div key={index} className="relative group rounded-lg overflow-hidden border border-gray-200">
                            <img
                              src={photoUrl}
                              alt={`Existing Photo ${index + 1}`}
                              className="h-40 w-full object-cover"
                            />
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <button
                                type="button"
                                onClick={() => removeExistingPhoto(photoUrl)}
                                className="bg-red-600 text-white p-2 rounded-full hover:bg-red-700 transition-colors"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                            {index === 0 && (
                              <div className="absolute top-2 left-2 bg-blue-600 text-white text-xs px-2 py-1 rounded-md">
                                Profile Photo
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* New Photos Section */}
                  <div>
                    <h4 className="text-md font-medium mb-2">Upload New Photos</h4>
                    <div className="flex flex-col gap-4">
                      {/* File Input */}
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                        <Upload className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                        <p className="text-sm text-gray-500 mb-2">Click to upload photos or drag and drop</p>
                        <p className="text-xs text-gray-400 mb-4">PNG, JPG or JPEG (max 5MB)</p>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          id="photo-upload"
                          onChange={handlePhotoChange}
                        />
                        <label
                          htmlFor="photo-upload"
                          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                        >
                          Select Photos
                        </label>
                      </div>
                      
                      {/* Preview of newly selected photos */}
                      {photoPreviews.length > 0 && (
                        <div>
                          <h4 className="text-md font-medium my-2">Selected Photos</h4>
                          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {photoPreviews.map((preview, index) => (
                              <div key={index} className="relative group rounded-lg overflow-hidden border border-gray-200">
                                <img
                                  src={preview}
                                  alt={`Preview ${index + 1}`}
                                  className="h-40 w-full object-cover"
                                />
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                  <button
                                    type="button"
                                    onClick={() => removePhoto(index)}
                                    className="bg-red-600 text-white p-2 rounded-full hover:bg-red-700 transition-colors"
                                  >
                                    <X className="h-4 w-4" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              </TabsContent>
            </Tabs>

            <DialogFooter>
              <Button type="submit" disabled={updateProfile.isPending}>
                {updateProfile.isPending ? "Saving..." : "Save Profile Changes"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}