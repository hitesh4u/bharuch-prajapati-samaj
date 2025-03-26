import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { InsertMember, insertMemberSchema } from "@shared/schema";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";

export default function RegistrationForm() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [submittedData, setSubmittedData] = useState<InsertMember | null>(null);
  const [sameAsCurrentAddress, setSameAsCurrentAddress] = useState(false);
  
  const form = useForm<InsertMember>({
    resolver: zodResolver(insertMemberSchema),
    defaultValues: {
      serialNumber: 0, // This will be auto-generated on the server
      name: "",
      // Current address fields
      address: "",
      village: "",
      taluka: "Bharuch",
      district: "Bharuch",
      pincode: "",
      // Native address fields
      nativeAddress: "",
      nativeVillage: "",
      nativeTaluka: "",
      nativeDistrict: "",
      nativePincode: "",
      mobileNumber: "",
      educationDetail: "",
      jobBusiness: "",
      bloodGroup: "",
      email: "",
    },
  });
  
  // Effect to copy current address to native address when checkbox is checked
  useEffect(() => {
    if (sameAsCurrentAddress) {
      const currentValues = form.getValues();
      form.setValue("nativeAddress", currentValues.address);
      form.setValue("nativeVillage", currentValues.village);
      form.setValue("nativeTaluka", currentValues.taluka);
      form.setValue("nativeDistrict", currentValues.district);
      form.setValue("nativePincode", currentValues.pincode);
    }
  }, [sameAsCurrentAddress, form]);

  const mutation = useMutation<InsertMember, Error, InsertMember>({
    mutationFn: async (data: InsertMember) => {
      // Ensure empty strings are used instead of null values
      const sanitizedData = Object.entries(data).reduce((acc, [key, value]) => {
        acc[key] = value === null ? "" : value;
        return acc;
      }, {} as Record<string, any>);
      
      try {
        const response = await apiRequest(
          "POST",
          "/api/members",
          sanitizedData
        );
        
        // Parse the response and return it as InsertMember
        const memberData = await response.json();
        return memberData;
      } catch (error) {
        console.error("Error creating member:", error);
        throw error;
      }
    },
    onSuccess: (data) => {
      toast({
        title: t("members.admin.success.title"),
        description: t("members.admin.success.description"),
      });
      queryClient.invalidateQueries({ queryKey: ["/api/members"] });
      setSubmittedData(data);
      form.reset();
    },
    onError: (error: Error) => {
      toast({
        title: t("members.admin.error.title"),
        description: error.message || t("members.admin.error.description"),
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertMember) => {
    mutation.mutate(data);
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle>{t("members.update.title")}</CardTitle>
        <CardDescription>
          {t("members.update.description")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 gap-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Personal Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">{t("personalInfo")}</h3>
                  <Separator />
                  
                  {/* Hidden field for serialNumber */}
                  <FormField
                    control={form.control}
                    name="serialNumber"
                    render={({ field }) => (
                      <FormItem>
                        <Input type="hidden" {...field} value={field.value || 0} />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="after:content-['*'] after:ml-0.5 after:text-red-500">
                          {t("members.memberDetails.name")}
                        </FormLabel>
                        <FormControl>
                          <Input placeholder={t("members.search.namePlaceholder")} {...field} />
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
                        <FormLabel>{t("bloodGroup")}</FormLabel>
                        <FormControl>
                          <Input placeholder="A+, B+, O+, AB+, etc." {...field} value={field.value || ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="educationDetail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("education")}</FormLabel>
                        <FormControl>
                          <Input placeholder="B.E., M.B.A., etc." {...field} value={field.value || ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="jobBusiness"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("occupation")}</FormLabel>
                        <FormControl>
                          <Input placeholder="Service, Business, etc." {...field} value={field.value || ""} />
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
                        <FormLabel className="after:content-[''] after:ml-0.5 after:text-red-500">
                          {t("email")}
                        </FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="example@mail.com" {...field} value={field.value || ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Contact Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">{t("contactInfo")}</h3>
                  <Separator />
                  
                  <FormField
                    control={form.control}
                    name="mobileNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="after:content-['*'] after:ml-0.5 after:text-red-500">
                          {t("number")}
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="9876543210" {...field} value={field.value || ""} />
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
                        <FormLabel className="after:content-['*'] after:ml-0.5 after:text-red-500">
                          {t("address")}
                        </FormLabel>
                        <FormControl>
                          <Input 
                            placeholder={t("members.search.addressPlaceholder")} 
                            {...field} 
                            value={field.value || ""} 
                            onChange={(e) => {
                              field.onChange(e);
                              // If checkbox is checked, update native address as well
                              if (sameAsCurrentAddress) {
                                form.setValue("nativeAddress", e.target.value);
                              }
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="village"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="after:content-['*'] after:ml-0.5 after:text-red-500">
                          {t("village")}
                        </FormLabel>
                        <FormControl>
                          <Input 
                            placeholder={t("members.search.villagePlaceholder")} 
                            {...field} 
                            value={field.value || ""} 
                            onChange={(e) => {
                              field.onChange(e);
                              // If checkbox is checked, update native village as well
                              if (sameAsCurrentAddress) {
                                form.setValue("nativeVillage", e.target.value);
                              }
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="taluka"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="after:content-['*'] after:ml-0.5 after:text-red-500">
                          {t("taluka")}
                        </FormLabel>
                        <FormControl>
                          <Input 
                            placeholder={t("members.search.talukaPlaceholder")} 
                            {...field} 
                            value={field.value || ""} 
                            onChange={(e) => {
                              field.onChange(e);
                              // If checkbox is checked, update native taluka as well
                              if (sameAsCurrentAddress) {
                                form.setValue("nativeTaluka", e.target.value);
                              }
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="district"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="after:content-['*'] after:ml-0.5 after:text-red-500">
                          {t("district")}
                        </FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Bharuch" 
                            {...field} 
                            value={field.value || "Bharuch"} 
                            onChange={(e) => {
                              field.onChange(e);
                              // If checkbox is checked, update native district as well
                              if (sameAsCurrentAddress) {
                                form.setValue("nativeDistrict", e.target.value);
                              }
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="pincode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="after:content-[''] after:ml-0.5 after:text-red-500">
                          {t("pincode")}
                        </FormLabel>
                        <FormControl>
                          <Input 
                            placeholder={t("members.search.pincodePlaceholder")} 
                            {...field} 
                            value={field.value || ""} 
                            onChange={(e) => {
                              field.onChange(e);
                              // If checkbox is checked, update native pincode as well
                              if (sameAsCurrentAddress) {
                                form.setValue("nativePincode", e.target.value);
                              }
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Native Address Section with Checkbox */}
              <div className="pt-4">
                <div className="flex items-center space-x-2 mb-4">
                  <Checkbox 
                    id="sameAsCurrentAddress" 
                    checked={sameAsCurrentAddress}
                    onCheckedChange={(checked) => {
                      if (checked === true) {
                        const currentValues = form.getValues();
                        form.setValue("nativeAddress", currentValues.address);
                        form.setValue("nativeVillage", currentValues.village);
                        form.setValue("nativeTaluka", currentValues.taluka);
                        form.setValue("nativeDistrict", currentValues.district);
                        form.setValue("nativePincode", currentValues.pincode);
                      }
                      setSameAsCurrentAddress(checked === true);
                    }}
                  />
                  <label
                    htmlFor="sameAsCurrentAddress"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    {t("members.nativeAddress.sameAsCurrentAddress")}
                  </label>
                </div>

                <h3 className="text-lg font-medium mb-2">{t("members.nativeAddress.title")}</h3>
                <Separator className="mb-4" />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="nativeAddress"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          {t("members.nativeAddress.address")}
                        </FormLabel>
                        <FormControl>
                          <Input 
                            placeholder={t("members.search.addressPlaceholder")} 
                            {...field} 
                            value={field.value || ""} 
                            disabled={sameAsCurrentAddress}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="nativeVillage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          {t("members.nativeAddress.village")}
                        </FormLabel>
                        <FormControl>
                          <Input 
                            placeholder={t("members.search.villagePlaceholder")} 
                            {...field} 
                            value={field.value || ""} 
                            disabled={sameAsCurrentAddress}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="nativeTaluka"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          {t("members.nativeAddress.taluka")}
                        </FormLabel>
                        <FormControl>
                          <Input 
                            placeholder={t("members.search.talukaPlaceholder")} 
                            {...field} 
                            value={field.value || ""} 
                            disabled={sameAsCurrentAddress}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="nativeDistrict"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          {t("members.nativeAddress.district")}
                        </FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Bharuch" 
                            {...field} 
                            value={field.value || ""} 
                            disabled={sameAsCurrentAddress}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="nativePincode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          {t("members.nativeAddress.pincode")}
                        </FormLabel>
                        <FormControl>
                          <Input 
                            placeholder={t("members.search.pincodePlaceholder")} 
                            {...field} 
                            value={field.value || ""} 
                            disabled={sameAsCurrentAddress}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end mt-4">
              <Button
                type="submit"
                className="w-full md:w-auto"
                disabled={mutation.isPending}
              >
                {mutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t("searching")}
                  </>
                ) : (
                  t("save")
                )}
              </Button>
            </div>
          </form>
        </Form>

        {submittedData && (
          <div className="mt-8 p-4 rounded-md bg-green-50 border border-green-200">
            <h3 className="text-green-700 text-lg font-medium mb-2">
              {t("members.admin.success.title")}
            </h3>
            <p className="text-green-600 mb-4">
              {t("members.admin.success.description")}
            </p>
            <Button
              variant="outline"
              onClick={() => setSubmittedData(null)}
              className="text-green-600 border-green-300 hover:bg-green-100"
            >
              {t("close")}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}