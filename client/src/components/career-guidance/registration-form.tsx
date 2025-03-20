import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { useMutation } from "@tanstack/react-query";
import { insertCareerGuidanceRegistrationSchema, type InsertCareerGuidanceRegistration } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CalendarIcon, ClockIcon, MapPinIcon, PhoneIcon } from "lucide-react";

export default function RegistrationForm() {
  const { t } = useTranslation();
  const { toast } = useToast();

  const form = useForm<InsertCareerGuidanceRegistration>({
    resolver: zodResolver(insertCareerGuidanceRegistrationSchema),
    defaultValues: {
      name: "",
      standard: "",
      address: "",
      mobileNo: "",
      location: undefined,
      higherEducationGoal: "",
      societyOpinion: "",
      accompanyingMembers: 0,
    },
  });

  const { mutate, isPending } = useMutation({
    mutationFn: async (data: InsertCareerGuidanceRegistration) => {
      const res = await apiRequest("POST", "/api/career-guidance/register", data);
      if (!res.ok) {
        throw new Error("Failed to register");
      }
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: t("careerGuidance.registration.success.title"),
        description: t("careerGuidance.registration.success.description"),
      });
      form.reset();
    },
    onError: () => {
      toast({
        title: t("careerGuidance.registration.error.title"),
        description: t("careerGuidance.registration.error.description"),
        variant: "destructive",
      });
    },
  });

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-4">Event Details</h3>
          <div className="grid gap-4 text-sm">
            <div className="flex items-center gap-2">
              <MapPinIcon className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Event Address:</span>
              <span>Narayan Vidhyalay School, Shaktinath, Bharuch</span>
            </div>
            <div className="flex items-center gap-2">
              <CalendarIcon className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Event Date:</span>
              <span>20-April-2025</span>
            </div>
            <div className="flex items-center gap-2">
              <ClockIcon className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Event Registration:</span>
              <span>8:30 to 9:30</span>
            </div>
            <div className="flex items-center gap-2">
              <ClockIcon className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Event Timing:</span>
              <span>9:30 to 11:30</span>
            </div>
            <div className="flex items-center gap-2">
              <PhoneIcon className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Contact Us:</span>
              <span>9429427319, 9998946476</span>
            </div>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit((data) => mutate(data))} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("careerGuidance.registration.form.name")}</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder={t("careerGuidance.registration.form.namePlaceholder")} 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="standard"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("careerGuidance.registration.form.standard")}</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder={t("careerGuidance.registration.form.standardPlaceholder")}
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("careerGuidance.registration.form.address")}</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder={t("careerGuidance.registration.form.addressPlaceholder")}
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="mobileNo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("careerGuidance.registration.form.mobileNo")}</FormLabel>
                  <FormControl>
                    <Input 
                      type="tel"
                      placeholder={t("careerGuidance.registration.form.mobileNoPlaceholder")}
                      {...field} 
                    />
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
                  <FormLabel>{t("careerGuidance.registration.form.location")}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t("careerGuidance.registration.form.locationPlaceholder")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {["Bharuch", "Ankleshwer", "Gadkhol_Mandva_Andara", "Hasot", "Jambuser", "Valia", "Zadeshwar", "Jhagadia"].map((loc) => (
                        <SelectItem key={loc} value={loc}>
                          {t(`careerGuidance.registration.form.locations.${loc}`)}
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
              name="accompanyingMembers"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("careerGuidance.registration.form.accompanyingMembers")}</FormLabel>
                  <FormControl>
                    <Input 
                      type="number"
                      min="0"
                      max="10"
                      placeholder={t("careerGuidance.registration.form.accompanyingMembersPlaceholder")}
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="higherEducationGoal"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("careerGuidance.registration.form.higherEducationGoal")}</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder={t("careerGuidance.registration.form.higherEducationGoalPlaceholder")}
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="societyOpinion"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("careerGuidance.registration.form.societyOpinion")}</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder={t("careerGuidance.registration.form.societyOpinionPlaceholder")}
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" disabled={isPending}>
              {isPending
                ? t("careerGuidance.registration.form.submitting")
                : t("careerGuidance.registration.form.submit")}
            </Button>
          </form>
        </Form>
      </Card>
    </div>
  );
}