import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray } from "react-hook-form";
import { compressImage } from "@/lib/image-compression";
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
  const { t } = useTranslation(['matrimonial', 'common']);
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
    Array.from(
      new Set([
        ...(profile.profilePhoto ? [profile.profilePhoto] : []),
        ...(profile.photos || []),
      ])
    )
  );

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      e.target.value = '';

      for (const file of files) {
        const compressed = await compressImage(file);
        if (compressed.size > 12 * 1024 * 1024) {
          toast({
            title: "Error",
            description: `Photo ${file.name} is too large`,
            variant: "destructive",
          });
          continue;
        }
        setSelectedPhotos(prev => [...prev, compressed]);

        const reader = new FileReader();
        reader.onloadend = () => {
          setPhotoPreviews(prev => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(compressed);
      }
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

  const uploadPhoto = (photo: File, index: number, isProfilePhoto: boolean): Promise<boolean> => {
    const photoFormData = new FormData();
    photoFormData.append('photo', photo);
    photoFormData.append('isProfilePhoto', isProfilePhoto ? 'true' : 'false');
    
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', `/api/matrimonial/profiles/${profile.id}/photo`);
      
      xhr.onload = function() {
        if (xhr.status >= 200 && xhr.status < 300) {
          console.log(`Photo ${index} uploaded successfully`);
          resolve(true);
        } else {
          console.error(`Photo ${index} upload failed with status ${xhr.status}`);
          reject(new Error(`Failed to upload photo ${index}`));
        }
      };
      
      xhr.onerror = function() {
        console.error(`Network error uploading photo ${index}`);
        reject(new Error('Network error'));
      };
      
      xhr.send(photoFormData);
    });
  };

  const onSubmit = async (data: InsertMatrimonialProfile) => {
    try {
      // Persist photo removals: keep only photos the admin did not delete.
      // existingPhotos holds the URLs still shown in the UI after deletions.
      const remainingPhotos = (profile.photos || []).filter(url => existingPhotos.includes(url));
      const remainingProfilePhoto = profile.profilePhoto && existingPhotos.includes(profile.profilePhoto)
        ? profile.profilePhoto
        : (remainingPhotos.length > 0 ? remainingPhotos[0] : null);

      const updateData = {
        ...data,
        photos: remainingPhotos,
        profilePhoto: remainingProfilePhoto,
      };

      // First update the profile data (including photo removals)
      const updatedProfile = await updateProfile.mutateAsync(updateData as InsertMatrimonialProfile);
      
      if (updatedProfile.id) {
        // Upload new photos
        if (selectedPhotos.length > 0) {
          let uploadSuccesses = 0;
          let uploadFailures = 0;
          
          for (let i = 0; i < selectedPhotos.length; i++) {
            try {
              await uploadPhoto(selectedPhotos[i], i, false);
              uploadSuccesses++;
            } catch (error) {
              console.error(`Error uploading photo ${i}:`, error);
              uploadFailures++;
            }
          }
          
          // Show appropriate toast message based on upload results
          if (uploadFailures > 0) {
            toast({
              title: uploadSuccesses > 0 ? "Partial Success" : "Upload Failed",
              description: uploadSuccesses > 0 
                ? `${uploadSuccesses} photos uploaded, ${uploadFailures} failed. Profile data was saved.`
                : "All photo uploads failed but profile data was saved",
              variant: "destructive",
            });
          } else {
            toast({
              title: "Success",
              description: `All ${uploadSuccesses} photos uploaded successfully`,
            });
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
                  {t("matrimonial.register.form.basicInformation", "Basic Information")} (Basic Info)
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
                  {t("matrimonial.register.form.familyInformation", "Family Information")}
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
                  <h3 className="text-lg font-medium mb-4">{t("matrimonial.register.form.basicInformation", "Basic Information")} (Basic Information)</h3>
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
                  <h3 className="text-lg font-medium mb-4">{t("matrimonial.register.form.mangal", "Mangal")} / {t("matrimonial.register.form.shani", "Shani")} (Astrological Information)</h3>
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
                  <h3 className="text-lg font-medium mb-4">Additional Information</h3>
                  <FormField
                    control={form.control}
                    name="about"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>About / Description</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Write about yourself, lifestyle, hobbies, etc."
                            className="min-h-[120px]"
                            {...field}
                            value={field.value || ''}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </Card>
              </TabsContent>

              {/* Career Information */}
              <TabsContent value="career" className="space-y-4">
                <Card className="p-4">
                  <h3 className="text-lg font-medium mb-4">Education & Career</h3>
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
                            <Input placeholder="Current occupation/profession" {...field} />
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
                              placeholder="Describe your job role and responsibilities"
                              className="min-h-[80px]"
                              {...field}
                              value={field.value || ''}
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
                            <Input placeholder="Example: ₹5-6 LPA" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </Card>

                <Card className="p-4">
                  <h3 className="text-lg font-medium mb-4">Location Information</h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="location"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Current Location</FormLabel>
                          <FormControl>
                            <Input placeholder="City, State, Country" {...field} />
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
                            <Input placeholder="Village/Town of origin" {...field} />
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
                    <FormField
                      control={form.control}
                      name="mosarContactName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t("matrimonial.register.form.mosarContactName", "Maternal Village Contact Name")}</FormLabel>
                          <FormControl>
                            <Input placeholder={t("matrimonial.register.form.mosarContactNamePlaceholder", "Enter contact person name in maternal village")} {...field} value={field.value || ''} />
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
                          <FormLabel>{t("matrimonial.register.form.mosarContactNumber", "Maternal Village Contact Number")}</FormLabel>
                          <FormControl>
                            <Input placeholder={t("matrimonial.register.form.mosarContactNumberPlaceholder", "Enter contact number in maternal village")} {...field} value={field.value || ''} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </Card>

                <Card className="p-4">
                  <h3 className="text-lg font-medium mb-4">Expectations</h3>
                  <FormField
                    control={form.control}
                    name="expectations"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Partner Expectations</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Describe what you are looking for in a partner"
                            className="min-h-[120px]"
                            {...field}
                            value={field.value || ''}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </Card>
              </TabsContent>

              {/* Family Information */}
              <TabsContent value="family" className="space-y-4">
                <Card className="p-4">
                  <h3 className="text-lg font-medium mb-4">Parents Information</h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="fatherName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Father's Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter father's name" {...field} />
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
                            <Input placeholder="Father's profession/occupation" {...field} />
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
                            <Input placeholder="Enter mother's name" {...field} />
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
                            <Input placeholder="Mother's profession/occupation" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </Card>

                <Card className="p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium">Siblings Information</h3>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => append({ name: '', occupation: '', isMarried: false })}
                      className="flex items-center gap-1"
                    >
                      <Plus className="h-4 w-4" /> Add Sibling
                    </Button>
                  </div>
                  
                  {fields.length === 0 ? (
                    <div className="text-center py-4 text-muted-foreground">
                      No siblings added. Click "Add Sibling" to add information about brothers/sisters.
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {fields.map((field, index) => (
                        <div key={field.id} className="p-4 border rounded-lg relative">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => remove(index)}
                            className="absolute top-2 right-2 h-7 w-7 text-destructive hover:text-destructive"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                          
                          <div className="grid gap-4 md:grid-cols-2">
                            <FormField
                              control={form.control}
                              name={`siblings.${index}.name`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Name</FormLabel>
                                  <FormControl>
                                    <Input {...field} placeholder="Sibling's name" />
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
                                    <Input {...field} placeholder="Sibling's occupation" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name={`siblings.${index}.isMarried`}
                              render={({ field }) => (
                                <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-4">
                                  <FormControl>
                                    <Switch
                                      checked={field.value}
                                      onCheckedChange={field.onChange}
                                    />
                                  </FormControl>
                                  <div className="space-y-1 leading-none">
                                    <FormLabel>Married</FormLabel>
                                    <FormDescription>
                                      Is this sibling married?
                                    </FormDescription>
                                  </div>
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

              {/* Contact */}
              <TabsContent value="contact" className="space-y-4">
                <Card className="p-4">
                  <h3 className="text-lg font-medium mb-4">Contact Information</h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="contact"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Contact Number</FormLabel>
                          <FormControl>
                            <Input placeholder="Phone number with country code" {...field} />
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

              {/* Photos */}
              <TabsContent value="photos" className="space-y-4">
                <Card className="p-4">
                  <h3 className="text-lg font-medium mb-4">Photos</h3>
                  
                  <div className="space-y-6">
                    {/* Existing Photos */}
                    <div>
                      <h4 className="text-md font-medium my-2">Existing Photos</h4>
                      {existingPhotos.length > 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                          {existingPhotos.map((photo, index) => (
                            <div key={index} className="relative group rounded-lg overflow-hidden border border-gray-200">
                              <img
                                src={photo}
                                alt={`Photo ${index + 1}`}
                                className="h-40 w-full object-cover"
                              />
                              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <button
                                  type="button"
                                  onClick={() => removeExistingPhoto(photo)}
                                  className="bg-red-600 text-white p-2 rounded-full hover:bg-red-700 transition-colors"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-4 text-muted-foreground border rounded-lg">
                          No existing photos
                        </div>
                      )}
                    </div>
                    
                    {/* New Photos */}
                    <div>
                      <div className="flex items-center justify-between my-4">
                        <h4 className="text-md font-medium">Add New Photos</h4>
                        <label
                          htmlFor="photoUpload"
                          className="inline-flex items-center gap-1 px-4 py-2 rounded-md bg-blue-50 text-blue-600 hover:bg-blue-100 cursor-pointer transition-colors"
                        >
                          <Upload className="h-4 w-4" />
                          Select Photos
                          <input
                            id="photoUpload"
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handlePhotoChange}
                            className="hidden"
                          />
                        </label>
                      </div>
                      
                      {photoPreviews.length > 0 && (
                        <div>
                          <h4 className="text-md font-medium my-2">Selected Photos</h4>
                          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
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