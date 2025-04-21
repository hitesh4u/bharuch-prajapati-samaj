import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery } from "@tanstack/react-query";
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CheckCircle2, Loader2, Phone, User } from "lucide-react";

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

// Committee area member type definition
type CommitteeMember = {
  id: number;
  name: string;
  position: string;
  contactNumber: string;
};

type AreaMembers = {
  area: string;
  members: CommitteeMember[];
};

export default function NotebookRegistrationForm() {
  const { t } = useTranslation(["common"]);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [selectedAreaMembers, setSelectedAreaMembers] = useState<CommitteeMember[]>([]);
  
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

  // Fetch committee areas data
  const { data: committeeAreas, isLoading: areasLoading } = useQuery({
    queryKey: ["/api/notebook/committee-areas"],
    select: (data: AreaMembers[]) => data,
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
      setSelectedAreaMembers([]);
      form.reset();
    },
  });

  // Quantity options for dropdown
  const quantityOptions = Array.from({ length: 20 }, (_, i) => i + 1);

  // Handle form submission
  function onSubmit(values: FormValues) {
    mutation.mutate(values);
  }
  
  // Handle area selection change
  function handleAreaChange(area: string) {
    // Update the form value
    form.setValue("area", area);
    
    // Update the selected area members
    if (committeeAreas) {
      const areaData = committeeAreas.find(item => item.area === area);
      setSelectedAreaMembers(areaData?.members || []);
    } else {
      setSelectedAreaMembers([]);
    }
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
                  <Select 
                    onValueChange={(value) => {
                      field.onChange(value);
                      handleAreaChange(value);
                    }} 
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={
                          areasLoading 
                            ? t("notebook.form.loadingAreas") 
                            : t("notebook.form.areaPlaceholder")
                        } />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {areasLoading ? (
                        <SelectItem value="loading" disabled>
                          <Loader2 className="h-4 w-4 animate-spin mr-2 inline" />
                          {t("notebook.form.loadingAreas")}
                        </SelectItem>
                      ) : committeeAreas && committeeAreas.length > 0 ? (
                        committeeAreas.map((areaData) => (
                          <SelectItem key={areaData.area} value={areaData.area}>
                            {areaData.area}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="no-areas" disabled>
                          {t("notebook.form.noAreasAvailable")}
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {/* Committee member details section - show when area is selected */}
            {selectedAreaMembers.length > 0 && (
              <div className="rounded-md border p-4 bg-muted/40 mt-2">
                <h4 className="font-medium mb-2">{t("notebook.form.areaContactTitle")}</h4>
                {selectedAreaMembers.map(member => (
                  <div key={member.id} className="flex flex-col space-y-1 mb-2 last:mb-0 border-b pb-2 last:border-b-0 last:pb-0">
                    <div className="flex items-center gap-1 text-sm">
                      <User className="h-4 w-4 text-primary/70" />
                      <span>{member.name}</span>
                      {member.position && (
                        <span className="text-muted-foreground ml-1">({member.position})</span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 text-sm">
                      <Phone className="h-4 w-4 text-primary/70" />
                      <a 
                        href={`tel:${member.contactNumber}`} 
                        className="text-primary hover:underline"
                      >
                        {member.contactNumber}
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}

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