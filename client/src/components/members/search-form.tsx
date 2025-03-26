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
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { SearchMember, searchMemberSchema } from "@shared/schema";
import { Loader2, Search, RotateCcw, MapPin, Building, Home, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface SearchFormProps {
  onSearch: (criteria: SearchMember) => void;
}

export default function SearchForm({ onSearch }: SearchFormProps) {
  const { t } = useTranslation();
  const [isSearching, setIsSearching] = useState(false);
  const [hasFilters, setHasFilters] = useState(false);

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
    
    // Check if any filters are applied
    const hasAnyFilter = Object.values(data).some(value => value && value.trim() !== "");
    setHasFilters(hasAnyFilter);
    
    onSearch(data);
    setIsSearching(false);
  };

  const handleReset = () => {
    form.reset({
      name: "",
      village: "",
      taluka: "",
      pincode: "",
    });
    setHasFilters(false);
  };

  const popularLocations = [
    { value: "Bharuch", label: t("locations.bharuch") },
    { value: "Ankleshwar", label: t("locations.ankleshwar") },
    { value: "Jambusar", label: t("locations.jambusar") },
  ];

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSearch)} className="space-y-6">
        <div className="bg-amber-50/40 p-6 rounded-lg border border-amber-200 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-base flex items-center">
                    <User className="h-4 w-4 mr-1.5 text-amber-600" />
                    {t("members.memberDetails.name")}
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input 
                        placeholder={t("members.search.namePlaceholder")} 
                        className="h-10 pl-9" 
                        {...field} 
                      />
                      <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                        <User className="h-4 w-4" />
                      </div>
                    </div>
                  </FormControl>
                  <FormDescription className="text-xs">
                    {t("members.search.nameHelp")}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="pincode"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-base flex items-center">
                    <MapPin className="h-4 w-4 mr-1.5 text-amber-600" />
                    {t("members.memberDetails.pincode")}
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input 
                        placeholder={t("members.search.pincodePlaceholder")} 
                        className="h-10 pl-9" 
                        {...field} 
                      />
                      <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                      </div>
                    </div>
                  </FormControl>
                  <FormDescription className="text-xs">
                    {t("members.search.pincodeHelp")}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="village"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-base flex items-center">
                    <Home className="h-4 w-4 mr-1.5 text-amber-600" />
                    {t("members.memberDetails.village")}
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input 
                        placeholder={t("members.search.villagePlaceholder") || "Enter village"} 
                        className="h-10 pl-9"
                        {...field} 
                      />
                      <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                        <Home className="h-4 w-4" />
                      </div>
                    </div>
                  </FormControl>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {popularLocations.map(location => (
                      <TooltipProvider key={location.value}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Badge 
                              variant="outline" 
                              className="cursor-pointer hover:bg-amber-100 border-amber-200 text-amber-700"
                              onClick={() => form.setValue('village', location.value)}
                            >
                              {location.label}
                            </Badge>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>{t("quickSelect")}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="taluka"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-base flex items-center">
                    <Building className="h-4 w-4 mr-1.5 text-amber-600" />
                    {t("members.memberDetails.taluka")}
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input 
                        placeholder={t("members.search.talukaPlaceholder") || "Enter taluka"} 
                        className="h-10 pl-9"
                        {...field} 
                      />
                      <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                        <Building className="h-4 w-4" />
                      </div>
                    </div>
                  </FormControl>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {popularLocations.map(location => (
                      <TooltipProvider key={location.value}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Badge 
                              variant="outline" 
                              className="cursor-pointer hover:bg-amber-100 border-amber-200 text-amber-700"
                              onClick={() => form.setValue('taluka', location.value)}
                            >
                              {location.label}
                            </Badge>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>{t("quickSelect")}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="flex flex-wrap justify-between items-center gap-4 mt-6">
            <div>
              {hasFilters && (
                <Button 
                  type="button" 
                  variant="ghost" 
                  size="sm"
                  onClick={handleReset}
                  className="text-amber-600 hover:text-amber-700 hover:bg-amber-50"
                >
                  <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
                  {t("members.search.reset")}
                </Button>
              )}
            </div>
            <div className="flex gap-3">
              <Button 
                type="reset" 
                variant="outline"
                onClick={handleReset}
                className="px-4 font-medium border-amber-200 text-amber-700 hover:bg-amber-50"
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                {t("members.search.reset")}
              </Button>
              <Button 
                type="submit" 
                disabled={isSearching}
                className="px-8 font-medium bg-amber-600 hover:bg-amber-700"
                size="default"
              >
                {isSearching ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t("searching")}
                  </>
                ) : (
                  <>
                    <Search className="mr-2 h-4 w-4" />
                    {t("members.search.searchButton")}
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </form>
    </Form>
  );
}