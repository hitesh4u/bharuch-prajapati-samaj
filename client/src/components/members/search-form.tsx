import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslation } from "react-i18next";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SearchMember, searchMemberSchema } from "@shared/schema";

interface SearchFormProps {
  onSearch: (criteria: SearchMember) => void;
}

export default function SearchForm({ onSearch }: SearchFormProps) {
  const { t } = useTranslation();
  const [isSearching, setIsSearching] = useState(false);

  const form = useForm<SearchMember>({
    resolver: zodResolver(searchMemberSchema),
    defaultValues: {
      name: "",
      village: "",
      taluka: "",
      bloodGroup: undefined,
      serialNumber: undefined,
    },
  });

  const handleSearch = (data: SearchMember) => {
    setIsSearching(true);
    
    // Process the form data before sending to the API
    const processedData = {
      ...data,
      bloodGroup: data.bloodGroup === "any" ? undefined : data.bloodGroup
    };
    
    onSearch(processedData);
    setIsSearching(false);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSearch)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("members.search.name")}</FormLabel>
              <FormControl>
                <Input placeholder={t("members.search.namePlaceholder")} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="village"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("members.memberDetails.village")}</FormLabel>
                <FormControl>
                  <Input placeholder={t("members.search.addressPlaceholder")} {...field} />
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
                <FormLabel>{t("members.memberDetails.taluka")}</FormLabel>
                <FormControl>
                  <Input placeholder={t("members.search.addressPlaceholder")} {...field} />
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
                <FormLabel>{t("donors.search.bloodType")}</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value || "any"}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder={t("donors.search.selectBloodType")} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="any">{t("donors.search.anyBloodType")}</SelectItem>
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
            name="serialNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("members.search.serialNumber")}</FormLabel>
                <FormControl>
                  <Input 
                    type="number"
                    placeholder={t("members.search.serialNumberPlaceholder")} 
                    {...field}
                    onChange={(e) => {
                      const value = e.target.value;
                      field.onChange(value ? parseInt(value) : undefined);
                    }}
                    value={field.value ?? ""}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex justify-end pt-4">
          <Button 
            type="submit" 
            disabled={isSearching}
            className="w-full md:w-auto"
          >
            {isSearching ? "Searching..." : t("members.search.searchButton")}
          </Button>
        </div>
      </form>
    </Form>
  );
}