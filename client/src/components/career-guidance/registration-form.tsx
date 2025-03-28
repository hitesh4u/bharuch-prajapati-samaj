import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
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
      stream: "", // Added stream to defaultValues
    },
  });

  const { mutate, isPending } = useMutation({
    mutationFn: async (data: InsertCareerGuidanceRegistration) => {
      const res = await apiRequest("POST", "/api/career-guidance/register", data);
      
      if (!res.ok) {
        // Try to parse the error details from the response
        const errorData = await res.json().catch(() => ({ error: "Failed to register" }));
        
        // If the server returned validation errors, set them in the form
        if (errorData.details) {
          // For each field with errors, set the error in the form
          Object.keys(errorData.details).forEach(field => {
            if (field !== "_errors") {
              const message = errorData.details[field]?._errors?.[0] || "Invalid field";
              form.setError(field as any, { message });
            }
          });
          
          // Throw a generic error to trigger the onError handler
          throw new Error(errorData.error || "Validation failed");
        }
        
        throw new Error(errorData.error || "Failed to register");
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
    onError: (error: Error) => {
      toast({
        title: t("careerGuidance.registration.error.title"),
        description: error.message || t("careerGuidance.registration.error.description"),
        variant: "destructive",
      });
    },
  });

  return (
    <div className="space-y-6">
      <Card className="p-6">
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
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t("careerGuidance.registration.form.standardPlaceholder")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {["Standard-10", "Standard-12", "Graduation", "Others"].map((std) => (
                        <SelectItem key={std} value={std}>
                          {t(`careerGuidance.registration.form.standards.${std}`)}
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