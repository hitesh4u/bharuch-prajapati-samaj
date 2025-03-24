import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { SearchMember } from "../../../shared/schema";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, X } from "lucide-react";

interface SearchFormProps {
  onSearch: (criteria: SearchMember) => void;
  isSearching?: boolean;
}

// Define validation schema for the search form
const searchSchema = z.object({
  nameGuj: z.string().optional(),
  nameEng: z.string().optional(),
  fatherNameGuj: z.string().optional(),
  fatherNameEng: z.string().optional(),
  mobileNo: z.string().optional(),
  bloodGroup: z.string().optional(),
  nativePlace: z.string().optional(),
});

export default function MembersSearchForm({ onSearch, isSearching = false }: SearchFormProps) {
  const { t } = useTranslation();
  const [hasSearched, setHasSearched] = useState(false);

  // Initialize form with empty values
  const form = useForm<SearchMember>({
    resolver: zodResolver(searchSchema),
    defaultValues: {
      nameGuj: "",
      nameEng: "",
      fatherNameGuj: "",
      fatherNameEng: "",
      mobileNo: "",
      bloodGroup: "",
      nativePlace: "",
    },
  });

  const handleSearch = (data: SearchMember) => {
    // Filter out empty values and transform field names to match server expectations
    const filteredData = Object.entries(data).reduce((acc, [key, value]) => {
      if (value && value.trim() !== "") {
        // Transform field names from Guj/Eng to combined fields
        if (key === 'nameGuj' || key === 'nameEng') {
          acc.name = value.trim();
        } else if (key === 'fatherNameGuj' || key === 'fatherNameEng') {
          acc.fatherName = value.trim();
        } else {
          acc[key] = value.trim();
        }
      }
      return acc;
    }, {} as SearchMember);

    // If at least one field has a value, perform search
    if (Object.keys(filteredData).length > 0) {
      onSearch(filteredData);
      setHasSearched(true);
    }
  };

  const handleReset = () => {
    form.reset();
    onSearch({});
    setHasSearched(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("Search Members")}</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSearch)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="nameGuj"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("Name (Gujarati)")}</FormLabel>
                    <FormControl>
                      <Input placeholder="નામ" {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="nameEng"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("Name (English)")}</FormLabel>
                    <FormControl>
                      <Input placeholder="Name" {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="fatherNameGuj"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("Father's Name (Gujarati)")}</FormLabel>
                    <FormControl>
                      <Input placeholder="પિતાનું નામ" {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="fatherNameEng"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("Father's Name (English)")}</FormLabel>
                    <FormControl>
                      <Input placeholder="Father's Name" {...field} />
                    </FormControl>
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
                      <Input placeholder="9876543210" {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="bloodGroup"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("Blood Group")}</FormLabel>
                    <FormControl>
                      <Input placeholder="A+, B-, O+" {...field} />
                    </FormControl>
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
                      <Input placeholder="Village/Town" {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>

            <div className="flex justify-end gap-2">
              {hasSearched && (
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={handleReset}
                  disabled={isSearching}
                >
                  <X className="h-4 w-4 mr-1" />
                  {t("Clear")}
                </Button>
              )}
              <Button type="submit" disabled={isSearching}>
                <Search className="h-4 w-4 mr-1" />
                {isSearching ? t("Searching...") : t("Search")}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}