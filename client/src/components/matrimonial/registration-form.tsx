import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { insertMatrimonialProfileSchema, type InsertMatrimonialProfile } from "@shared/schema";
import { Button } from "@/components/ui/button";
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
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Calendar as CalendarIcon, UserPlus } from "lucide-react";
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

  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Check file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "Error",
          description: "Photo size must be less than 5MB",
          variant: "destructive",
        });
        event.target.value = '';
        return;
      }

      // Create preview URL
      const url = URL.createObjectURL(file);
      setPhotoPreview(url);
    } else {
      setPhotoPreview(null);
    }
  };

  const onSubmit = async (data: InsertMatrimonialProfile) => {
    try {
      const photoInput = document.querySelector<HTMLInputElement>('input[name="photo"]');
      const photoFile = photoInput?.files?.[0];

      // First create the profile
      const profile = await registerProfile.mutateAsync(data);

      // If there's a photo and the profile was created successfully, upload it
      if (photoFile && profile.id) {
        const photoData = new FormData();
        photoData.append("photo", photoFile);

        const photoResponse = await apiRequest(
          "POST",
          `/api/matrimonial/profiles/${profile.id}/photo`,
          photoData,
          { // Add proper headers for multipart/form-data
            headers: {
              // Don't set Content-Type here, let the browser set it with the boundary
              Accept: "application/json",
            },
          }
        );

        if (!photoResponse.ok) {
          throw new Error("Failed to upload photo");
        }
      }

      // Show success toast
      toast({
        title: t("matrimonial.register.success.title"),
        description: t("matrimonial.register.success.description"),
      });

      form.reset();
    } catch (error) {
      console.error("Profile creation error:", error);
      toast({
        title: t("matrimonial.register.error.title"),
        description: typeof error === 'string' ? error : t("matrimonial.register.error.description"),
        variant: "destructive",
      });
    }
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
                          disabled={(date) => {
                            const eighteenYearsAgo = new Date();
                            eighteenYearsAgo.setFullYear(eighteenYearsAgo.getFullYear() - 18);
                            return date > new Date() || date < eighteenYearsAgo;
                          }}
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
                            nav_button: cn(
                              "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors",
                              "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
                              "disabled:pointer-events-none disabled:opacity-50",
                              "hover:bg-accent hover:text-accent-foreground h-7 w-7 bg-transparent p-0"
                            ),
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
                      name="photo"
                      accept="image/*"
                      className="cursor-pointer"
                      onChange={handlePhotoChange}
                    />
                    {photoPreview && (
                      <div className="mt-2">
                        <img
                          src={photoPreview}
                          alt="Preview"
                          className="max-w-[200px] rounded-md"
                        />
                      </div>
                    )}
                  </div>
                </FormControl>
                <p className="text-sm text-muted-foreground">
                  {t("matrimonial.register.form.photoPlaceholder")}
                </p>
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