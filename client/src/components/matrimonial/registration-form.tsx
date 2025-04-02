import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray } from "react-hook-form";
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
import { Calendar as CalendarIcon, UserPlus, ChevronLeft, ChevronRight, X, Plus, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import DatePicker from "react-datepicker";
import { Switch } from "@/components/ui/switch";
import "react-datepicker/dist/react-datepicker.css";
import ProfileCompletionProgress from "./profile-completion-progress";

const MARITAL_STATUS = ["single", "divorced", "widowed"];

const RequiredLabel = ({ children }: { children: React.ReactNode }) => (
  <div className="flex items-center gap-1">
    {children}
    <span className="text-red-500">*</span>
  </div>
);

export default function RegistrationForm() {
  const { toast } = useToast();
  const { t } = useTranslation();

  const maxDate = subYears(new Date(), 18);

  const form = useForm<InsertMatrimonialProfile>({
    resolver: zodResolver(insertMatrimonialProfileSchema),
    defaultValues: {
      name: "",
      gender: "M",
      birthDate: "",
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
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "siblings",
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

    if (files.length + selectedPhotos.length > 5) {
      toast({
        title: "Error",
        description: "Maximum 5 photos allowed",
        variant: "destructive",
      });
      event.target.value = '';
      return;
    }

    const validFiles = files.filter(file => {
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
    try {
      if (selectedPhotos.length < 3) {
        toast({
          title: "Error",
          description: "Please upload at least 3 photos",
          variant: "destructive",
        });
        return;
      }

      const profile = await registerProfile.mutateAsync({
        ...data,
        isActive: true,
        isApproved: false,
        isRejected: false,
        isVisible: true,
        createdAt: new Date().toISOString(),
      });

      if (profile.id) {
        const profilePhotoFormData = new FormData();
        profilePhotoFormData.append('photo', selectedPhotos[0]);
        profilePhotoFormData.append('isProfilePhoto', 'true');

        const profilePhotoRes = await fetch(`/api/matrimonial/profiles/${profile.id}/photo`, {
          method: 'POST',
          body: profilePhotoFormData,
        });

        if (!profilePhotoRes.ok) throw new Error('Failed to upload profile photo');

        for (let i = 1; i < selectedPhotos.length; i++) {
          const photoFormData = new FormData();
          photoFormData.append('photo', selectedPhotos[i]);
          photoFormData.append('isProfilePhoto', 'false');

          const photoRes = await fetch(`/api/matrimonial/profiles/${profile.id}/photo`, {
            method: 'POST',
            body: photoFormData,
          });

          if (!photoRes.ok) throw new Error('Failed to upload additional photos');
        }

        form.reset();
        setSelectedPhotos([]);
        setPhotoPreviews([]);

        toast({
          title: "Success",
          description: "Profile created successfully!",
        });
      }
    } catch (error) {
      console.error("Profile creation error:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create profile",
        variant: "destructive",
      });
    }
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
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-6">
          <UserPlus className="h-5 w-5 text-red-500" />
          <h2 className="text-lg font-semibold">{t("matrimonial.register.title")}</h2>
        </div>

        <div className="text-sm text-muted-foreground mb-6">
          Fields marked with <span className="text-red-500">*</span> are required
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">{t("matrimonial.register.form.basicInformation")}</h3>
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
                          onChange={(date: Date) => {
                            if (date) {
                              field.onChange(format(date, 'yyyy-MM-dd'));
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
              <h3 className="text-lg font-semibold">{t("matrimonial.register.form.familyInformation")}</h3>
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
                <div className="flex items-center justify-between">
                  <h4 className="text-base font-medium">{t("matrimonial.register.form.siblings")}</h4>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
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
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormItem>
                <FormLabel>
                  <RequiredLabel>{t("matrimonial.register.form.photo")}</RequiredLabel>
                </FormLabel>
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
        <div className="mt-6">
          <ProfileCompletionProgress profile={form.getValues()} />
        </div>
      </Card>
    </motion.div>
  );
}