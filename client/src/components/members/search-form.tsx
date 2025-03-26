import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
      pincode: "",
    },
  });

  const handleSearch = (data: SearchMember) => {
    setIsSearching(true);
    onSearch(data);
    setIsSearching(false);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSearch)} className="space-y-6">
        <div className="bg-muted/30 p-6 rounded-lg border border-border/50">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base">{t("members.memberDetails.name")}</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder={t("members.search.namePlaceholder")} 
                      className="h-10" 
                      {...field} 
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
                  <FormLabel className="text-base">{t("members.memberDetails.pincode")}</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder={t("members.search.pincodePlaceholder")} 
                      className="h-10" 
                      {...field} 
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
                  <FormLabel className="text-base">{t("members.memberDetails.village")}</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder={t("members.search.villagePlaceholder") || "Enter village"} 
                      className="h-10"
                      {...field} 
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
                  <FormLabel className="text-base">{t("members.memberDetails.taluka")}</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder={t("members.search.talukaPlaceholder") || "Enter taluka"} 
                      className="h-10"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="flex justify-end mt-6">
            <Button 
              type="submit" 
              disabled={isSearching}
              className="w-full md:w-auto px-8"
              size="lg"
            >
              {isSearching ? t("searching") : t("search")}
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
}