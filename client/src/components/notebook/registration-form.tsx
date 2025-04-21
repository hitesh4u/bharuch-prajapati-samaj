import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { useTranslation } from "react-i18next";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { insertNotebookRegistrationSchema } from "@shared/schema";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CheckCircle2, Loader2 } from "lucide-react";

// Define form validation schema that matches the backend schema
const formSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters" }),
  contactNumber: z
    .string()
    .min(10, { message: "Phone number must be at least 10 digits" })
    .max(15, { message: "Phone number must not exceed 15 digits" })
    .regex(/^[0-9+\-\s]+$/, { message: "Invalid phone number format" }),
  area: z.string().min(2, { message: "Area is required" }),
  dazonQuantity: z
    .number()
    .min(1, { message: "Quantity must be at least 1" })
    .max(100, { message: "Quantity cannot exceed 100" }),
  address: z.string().min(5, { message: "Address must be at least 5 characters" }),
});

type FormValues = z.infer<typeof formSchema>;

export default function NotebookRegistrationForm() {
  const { t } = useTranslation(["common"]);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  
  // Set up the form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      contactNumber: "",
      area: "",
      dazonQuantity: 1,
      address: "",
    },
  });

  // Set up the mutation
  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const res = await apiRequest("POST", "/api/notebook/register", values);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notebook/registrations"] });
      setSubmitSuccess(true);
      form.reset();
    },
  });

  // Quantity options for dropdown
  const quantityOptions = Array.from({ length: 20 }, (_, i) => i + 1);

  // Handle form submission
  function onSubmit(values: FormValues) {
    mutation.mutate(values);
  }

  if (submitSuccess) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardContent className="pt-6">
          <Alert className="bg-green-50 border-green-200">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            <AlertTitle className="text-green-800 font-semibold">
              {t("notebook.success.title")}
            </AlertTitle>
            <AlertDescription className="text-green-700">
              {t("notebook.success.description")}
            </AlertDescription>
          </Alert>
          <div className="mt-4 flex justify-center">
            <Button onClick={() => setSubmitSuccess(false)} className="w-full">
              {t("notebook.success.registerAnother")}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>{t("notebook.title")}</CardTitle>
        <CardDescription>{t("notebook.subtitle")}</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("notebook.form.name")}*</FormLabel>
                  <FormControl>
                    <Input placeholder={t("notebook.form.namePlaceholder")} {...field} />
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
                  <FormLabel>{t("notebook.form.contactNumber")}*</FormLabel>
                  <FormControl>
                    <Input placeholder={t("notebook.form.contactNumberPlaceholder")} {...field} />
                  </FormControl>
                  <FormDescription>
                    {t("notebook.form.contactNumberHelp")}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="area"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("notebook.form.area")}*</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t("notebook.form.areaPlaceholder")} />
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
              name="dazonQuantity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("notebook.form.dazonQuantity")}*</FormLabel>
                  <FormControl>
                    <Select
                      onValueChange={(value) => field.onChange(parseInt(value))}
                      value={field.value.toString()}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={t("notebook.form.dazonQuantity")} />
                      </SelectTrigger>
                      <SelectContent>
                        {quantityOptions.map((num) => (
                          <SelectItem key={num} value={num.toString()}>
                            {num}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormDescription>{t("notebook.form.dazonQuantityHelp")}</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("notebook.form.address")}*</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={t("notebook.form.addressPlaceholder")}
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button 
              type="submit" 
              className="w-full" 
              disabled={mutation.isPending}
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t("notebook.form.submitting")}
                </>
              ) : (
                t("notebook.form.submit")
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}