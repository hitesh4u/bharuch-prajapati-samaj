import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { insertMatrimonialProfileSchema, type InsertMatrimonialProfile } from "@shared/schema";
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
import { format } from "date-fns";
import { Calendar as CalendarIcon, UserPlus, ChevronLeft, ChevronRight, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";
import { Input } from "@/components/ui/input";
import { useState } from "react";

const MARITAL_STATUS = ["single", "divorced", "widowed"];

export default function RegistrationForm() {
  const { toast } = useToast();
  const { t } = useTranslation();

  const form = useForm<InsertMatrimonialProfile>({
    resolver: zodResolver(insertMatrimonialProfileSchema),
    defaultValues: {
      name: "",
      gender: "M",
      birthDate: format(new Date(), 'yyyy-MM-dd'),
      height: "",
      education: "",
      occupation: "",
      income: "",
      location: "",
      maritalStatus: "single",
      about: "",
      expectations: "",
      contact: "",
      email: "",
    },
  });

  const registerProfile = useMutation({
    mutationFn: async (data: InsertMatrimonialProfile) => {
      const res = await apiRequest("POST", "/api/matrimonial/profiles", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/matrimonial/profiles/search"] });
      toast({
        title: t("matrimonial.register.success.title"),
        description: t("matrimonial.register.success.description"),
      });
      form.reset();
    },
    onError: () => {
      toast({
        title: t("matrimonial.register.error.title"),
        description: t("matrimonial.register.error.description"),
        variant: "destructive",
      });
    },
  });

  const [selectedPhotos, setSelectedPhotos] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const [previewIndex, setPreviewIndex] = useState<number>(0);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);

    // Validate total number of images (including existing ones)
    if (files.length + selectedPhotos.length > 5) {
      toast({
        title: "Error",
        description: "Maximum 5 photos allowed",
        variant: "destructive",
      });
      event.target.value = '';
      return;
    }

    // Validate each file
    const validFiles = files.filter(file => {
      // Check file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "Error",
          description: `Photo ${file.name} exceeds 5MB limit`,
          variant: "destructive",
        });
        return false;
      }
      return true;
    });

    if (validFiles.length > 0) {
      // Create preview URLs for new files
      const newPreviews = validFiles.map(file => URL.createObjectURL(file));

      // Update state with new files and previews
      setSelectedPhotos(prev => [...prev, ...validFiles]);
      setPhotoPreviews(prev => [...prev, ...newPreviews]);
    }
  };

  const removePhoto = (index: number) => {
    setSelectedPhotos(prev => prev.filter((_, i) => i !== index));
    setPhotoPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: InsertMatrimonialProfile) => {
    try {
      // Validate minimum photo requirement
      if (selectedPhotos.length < 3) {
        toast({
          title: "Error",
          description: "Please upload at least 3 photos",
          variant: "destructive",
        });
        return;
      }

      // First create the profile
      const profile = await registerProfile.mutateAsync(data);

      // If profile was created successfully, upload all photos
      if (profile.id) {
        // Upload profile photo (first photo) first
        const formData = new FormData();
        formData.append('photo', selectedPhotos[0]);
        formData.append('isProfilePhoto', 'true');

        const profilePhotoResponse = await fetch(`/api/matrimonial/profiles/${profile.id}/photo`, {
          method: 'POST',
          body: formData,
        });

        if (!profilePhotoResponse.ok) {
          const errorData = await profilePhotoResponse.json();
          throw new Error(errorData.error || 'Failed to upload profile photo');
        }

        // Upload remaining photos
        for (let i = 1; i < selectedPhotos.length; i++) {
          const formData = new FormData();
          formData.append('photo', selectedPhotos[i]);

          const photoResponse = await fetch(`/api/matrimonial/profiles/${profile.id}/photo`, {
            method: 'POST',
            body: formData,
          });

          if (!photoResponse.ok) {
            const errorData = await photoResponse.json();
            throw new Error(errorData.error || 'Failed to upload photos');
          }
        }
      }

      // Show success toast
      toast({
        title: t("matrimonial.register.success.title"),
        description: t("matrimonial.register.success.description"),
      });

      // Reset form and photos
      form.reset();
      setSelectedPhotos([]);
      setPhotoPreviews([]);
      const photoInput = document.querySelector<HTMLInputElement>('input[name="photos"]');
      if (photoInput) {
        photoInput.value = '';
      }

    } catch (error) {
      console.error("Profile creation error:", error);
      let errorMessage = t("matrimonial.register.error.description");

      // Handle specific duplicate entry errors
      if (error instanceof Error) {
        if (error.message.includes('Email address is already registered')) {
          errorMessage = 'This email address is already registered. Please use a different email.';
        } else if (error.message.includes('Contact number is already registered')) {
          errorMessage = 'This contact number is already registered. Please use a different number.';
        }
      }

      toast({
        title: t("matrimonial.register.error.title"),
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const eighteenYearsAgo = new Date();
  eighteenYearsAgo.setFullYear(eighteenYearsAgo.getFullYear() - 18);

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
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-6">
          <UserPlus className="h-5 w-5 text-red-500" />
          <h2 className="text-lg font-semibold">{t("matrimonial.register.title")}</h2>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("matrimonial.register.form.name")}</FormLabel>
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
                    <FormLabel>{t("matrimonial.register.form.gender")}</FormLabel>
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
                    <FormLabel>{t("matrimonial.register.form.birthDate")}</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(new Date(field.value), "PPP")
                            ) : (
                              <span>{t("matrimonial.register.form.birthDatePlaceholder")}</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value ? new Date(field.value) : undefined}
                          onSelect={(date) => field.onChange(date ? format(date, 'yyyy-MM-dd') : '')}
                          disabled={(date) =>
                            date > new Date() || // Future dates
                            date >= eighteenYearsAgo // Less than 18 years old
                          }
                          captionLayout="dropdown-buttons"
                          fromYear={1920}
                          toYear={new Date().getFullYear() - 18}
                          classNames={{
                            caption_dropdowns: "flex justify-center gap-2",
                            dropdown: "cursor-pointer rounded-md border border-input bg-background p-2",
                            dropdown_month: "w-32",
                            dropdown_year: "w-24",
                            head_cell: "text-muted-foreground font-medium",
                            cell: cn(
                              "relative p-0 text-center text-sm focus-within:relative focus-within:z-20",
                              "hover:bg-accent hover:text-accent-foreground"
                            ),
                            day: cn(
                              "h-9 w-9 p-0 font-normal",
                              "hover:bg-accent hover:text-accent-foreground",
                              "focus:bg-accent focus:text-accent-foreground focus:outline-none"
                            ),
                            day_selected: "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
                            day_today: "bg-accent text-accent-foreground",
                            day_disabled: "text-muted-foreground opacity-50",
                            day_range_middle:
                              "aria-selected:bg-accent aria-selected:text-accent-foreground",
                            day_hidden: "invisible",
                          }}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="height"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("matrimonial.register.form.height")}</FormLabel>
                    <FormControl>
                      <Input placeholder={t("matrimonial.register.form.heightPlaceholder")} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="education"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("matrimonial.register.form.education")}</FormLabel>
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
                    <FormLabel>{t("matrimonial.register.form.occupation")}</FormLabel>
                    <FormControl>
                      <Input placeholder={t("matrimonial.register.form.occupationPlaceholder")} {...field} />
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
                    <FormLabel>{t("matrimonial.register.form.income")}</FormLabel>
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
                    <FormLabel>{t("matrimonial.register.form.location")}</FormLabel>
                    <FormControl>
                      <Input placeholder={t("matrimonial.register.form.locationPlaceholder")} {...field} />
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
                    <FormLabel>{t("matrimonial.register.form.maritalStatus")}</FormLabel>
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
                    <FormLabel>{t("matrimonial.register.form.contact")}</FormLabel>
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
                    <FormLabel>{t("matrimonial.register.form.email")}</FormLabel>
                    <FormControl>
                      <Input placeholder={t("matrimonial.register.form.emailPlaceholder")} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-4">
              <FormField
                control={form.control}
                name="about"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("matrimonial.register.form.about")}</FormLabel>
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
                    <FormLabel>{t("matrimonial.register.form.expectations")}</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder={t("matrimonial.register.form.expectationsPlaceholder")}
                        className="min-h-[100px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormItem>
                <FormLabel>{t("matrimonial.register.form.photo")}</FormLabel>
                <FormControl>
                  <div className="space-y-4">
                    <Input
                      type="file"
                      name="photos"
                      accept="image/*"
                      multiple
                      className="cursor-pointer"
                      onChange={handlePhotoChange}
                    />
                    <div className="text-sm text-muted-foreground">
                      {t("matrimonial.register.form.photoPlaceholder")}
                      <br />
                      {selectedPhotos.length}/3 photos uploaded (minimum 3 required)
                    </div>
                    {photoPreviews.length > 0 && (
                      <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-4">
                        {photoPreviews.map((preview, index) => (
                          <div key={index} className="relative group">
                            <Dialog open={isPreviewOpen && previewIndex === index} onOpenChange={(open) => {
                              setIsPreviewOpen(open);
                              if (open) setPreviewIndex(index);
                            }}>
                              <DialogTrigger asChild>
                                <div className="cursor-pointer relative">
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
                                      Profile Photo
                                    </div>
                                  )}
                                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-opacity flex items-center justify-center">
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      className="h-8 w-8 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                                      fill="none"
                                      viewBox="0 0 24 24"
                                      stroke="currentColor"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                                      />
                                    </svg>
                                  </div>
                                </div>
                              </DialogTrigger>
                              <DialogContent className="max-w-4xl">
                                <DialogHeader>
                                  <DialogTitle>
                                    {index === 0 ? "Profile Photo" : `Photo ${index + 1}`}
                                  </DialogTitle>
                                  <DialogDescription>
                                    Photo {previewIndex + 1} of {photoPreviews.length}
                                  </DialogDescription>
                                </DialogHeader>
                                <div className="relative">
                                  <img
                                    src={photoPreviews[previewIndex]}
                                    alt={`Full Preview ${previewIndex + 1}`}
                                    className="w-full rounded-lg"
                                  />
                                  {photoPreviews.length > 1 && (
                                    <>
                                      <button
                                        onClick={previousImage}
                                        className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors"
                                      >
                                        <ChevronLeft className="h-6 w-6" />
                                      </button>
                                      <button
                                        onClick={nextImage}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors"
                                      >
                                        <ChevronRight className="h-6 w-6" />
                                      </button>
                                    </>
                                  )}
                                </div>
                              </DialogContent>
                            </Dialog>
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

            <Button
              type="submit"
              className="w-full md:w-auto bg-red-600 hover:bg-red-700"
              disabled={registerProfile.isPending}
            >
              {registerProfile.isPending ? (
                t("matrimonial.register.form.submitting")
              ) : (
                t("matrimonial.register.form.submit")
              )}
            </Button>
          </form>
        </Form>
      </Card>
    </motion.div>
  );
}