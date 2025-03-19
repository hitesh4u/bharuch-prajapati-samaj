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
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

export default function RegistrationForm() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [location] = useLocation();

  const eventId = new URLSearchParams(location.split('?')[1]).get('eventId');

  const form = useForm<InsertCareerGuidanceRegistration>({
    resolver: zodResolver(insertCareerGuidanceRegistrationSchema),
    defaultValues: {
      eventId: eventId ? parseInt(eventId) : undefined,
      name: "",
      contactNumber: "",
      email: "",
      education: "",
      currentStandard: "",
      stream: "",
      parentName: "",
      parentContact: "",
    },
  });

  const { mutate, isPending } = useMutation({
    mutationFn: async (data: InsertCareerGuidanceRegistration) => {
      const res = await apiRequest("POST", "/api/career-guidance/register", data);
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
          name="contactNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("careerGuidance.registration.form.contact")}</FormLabel>
              <FormControl>
                <Input 
                  placeholder={t("careerGuidance.registration.form.contactPlaceholder")}
                  type="tel"
                  {...field} 
                />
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
              <FormLabel>{t("careerGuidance.registration.form.email")}</FormLabel>
              <FormControl>
                <Input 
                  placeholder={t("careerGuidance.registration.form.emailPlaceholder")}
                  type="email"
                  {...field} 
                />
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
              <FormLabel>{t("careerGuidance.registration.form.education")}</FormLabel>
              <FormControl>
                <Input 
                  placeholder={t("careerGuidance.registration.form.educationPlaceholder")}
                  {...field} 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="currentStandard"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("careerGuidance.registration.form.currentStandard")}</FormLabel>
              <FormControl>
                <Input 
                  placeholder={t("careerGuidance.registration.form.currentStandardPlaceholder")}
                  {...field} 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="stream"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("careerGuidance.registration.form.stream")}</FormLabel>
              <FormControl>
                <Input 
                  placeholder={t("careerGuidance.registration.form.streamPlaceholder")}
                  {...field} 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="parentName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("careerGuidance.registration.form.parentName")}</FormLabel>
              <FormControl>
                <Input 
                  placeholder={t("careerGuidance.registration.form.parentNamePlaceholder")}
                  {...field} 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="parentContact"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("careerGuidance.registration.form.parentContact")}</FormLabel>
              <FormControl>
                <Input 
                  placeholder={t("careerGuidance.registration.form.parentContactPlaceholder")}
                  type="tel"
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
  );
}
