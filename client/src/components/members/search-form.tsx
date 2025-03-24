import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { SearchMember } from "../../../shared/schema";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface SearchFormProps {
  onSearch: (criteria: SearchMember) => void;
  isSearching?: boolean;
}

export default function MembersSearchForm({ onSearch, isSearching = false }: SearchFormProps) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);

  const searchSchema = z.object({
    name: z.string().optional(),
    fatherName: z.string().optional(),
    surname: z.string().optional(),
    mobileNo: z.string().optional(),
    bloodGroup: z.string().optional(),
    nativePlace: z.string().optional(),
    education: z.string().optional(),
    business: z.string().optional(),
  });

  const form = useForm<z.infer<typeof searchSchema>>({
    resolver: zodResolver(searchSchema),
    defaultValues: {
      name: "",
      fatherName: "",
      surname: "",
      mobileNo: "",
      bloodGroup: "",
      nativePlace: "",
      education: "",
      business: "",
    },
  });

  const handleSearch = (data: SearchMember) => {
    onSearch(data);
  };

  return (
    <Card className="w-full mb-6">
      <CardHeader>
        <CardTitle className="text-xl">{t("Search Members")}</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSearch)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("Name")}</FormLabel>
                    <FormControl>
                      <Input placeholder={t("Enter name")} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="surname"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("Surname")}</FormLabel>
                    <FormControl>
                      <Input placeholder={t("Enter surname")} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {expanded && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="fatherName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("Father's Name")}</FormLabel>
                        <FormControl>
                          <Input placeholder={t("Enter father's name")} {...field} />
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
                        <FormLabel>{t("Mobile Number")}</FormLabel>
                        <FormControl>
                          <Input placeholder={t("Enter mobile number")} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="bloodGroup"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("Blood Group")}</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={t("Select blood group")} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="">Any</SelectItem>
                            <SelectItem value="A+">A+</SelectItem>
                            <SelectItem value="A-">A-</SelectItem>
                            <SelectItem value="B+">B+</SelectItem>
                            <SelectItem value="B-">B-</SelectItem>
                            <SelectItem value="AB+">AB+</SelectItem>
                            <SelectItem value="AB-">AB-</SelectItem>
                            <SelectItem value="O+">O+</SelectItem>
                            <SelectItem value="O-">O-</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="nativePlace"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("Native Place")}</FormLabel>
                        <FormControl>
                          <Input placeholder={t("Enter native place")} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="education"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("Education")}</FormLabel>
                        <FormControl>
                          <Input placeholder={t("Enter education")} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="business"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("Business/Occupation")}</FormLabel>
                        <FormControl>
                          <Input placeholder={t("Enter business or occupation")} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </>
            )}

            <div className="flex justify-between">
              <Button 
                type="button" 
                variant="ghost" 
                onClick={() => setExpanded(!expanded)}
              >
                {expanded ? t("Show Less") : t("Show More Filters")}
              </Button>
              <Button type="submit" disabled={isSearching}>
                {isSearching ? t("Searching...") : t("Search")}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}