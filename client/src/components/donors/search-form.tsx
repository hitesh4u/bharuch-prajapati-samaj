import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { searchDonorSchema, type SearchDonor } from "@shared/schema";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Filter } from "lucide-react";
import { useTranslation } from "react-i18next";

const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

interface SearchFormProps {
  onSearch: (criteria: SearchDonor) => void;
}

export default function SearchForm({ onSearch }: SearchFormProps) {
  const [ageRange, setAgeRange] = useState<[number, number]>([0, 100]);
  const { t } = useTranslation();

  const form = useForm<SearchDonor>({
    resolver: zodResolver(searchDonorSchema),
    defaultValues: {
      name: "",
      bloodType: undefined,
      sex: undefined,
      ageRange: {
        min: 0,
        max: 100,
      },
    },
  });

  const handleSearch = (data: SearchDonor) => {
    const searchData = {
      ...data,
      bloodType: data.bloodType === "any" ? undefined : data.bloodType,
      name: data.name || undefined, 
      ageRange: {
        min: ageRange[0],
        max: ageRange[1],
      },
    };
    onSearch(searchData);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleSearch)}
          className="bg-white rounded-lg shadow-lg p-6 space-y-6"
        >
          <div className="flex items-center gap-2 mb-6">
            <Filter className="h-5 w-5 text-red-500" />
            <h2 className="text-lg font-semibold">{t("donors.search.title")}</h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("donors.search.name")}</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder={t("donors.search.namePlaceholder")}
                      {...field} 
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="bloodType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("donors.search.bloodType")}</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value || "any"}
                  >
                    <FormControl>
                      <SelectTrigger className="h-10">
                        <SelectValue placeholder={t("donors.search.selectBloodType")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="any">{t("donors.search.anyBloodType")}</SelectItem>
                      {BLOOD_TYPES.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="sex"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("donors.search.gender")}</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value || "any"}
                  >
                    <FormControl>
                      <SelectTrigger className="h-10">
                        <SelectValue placeholder={t("donors.search.selectGender")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="any">{t("donors.search.anyGender")}</SelectItem>
                      <SelectItem value="M">{t("donors.search.male")}</SelectItem>
                      <SelectItem value="F">{t("donors.search.female")}</SelectItem>
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />
          </div>

          <div className="space-y-4">
            <FormLabel>
              {t("donors.search.ageRange", { min: ageRange[0], max: ageRange[1] })}
            </FormLabel>
            <Slider
              defaultValue={[0, 100]}
              max={100}
              min={0}
              step={1}
              value={ageRange}
              onValueChange={(value) => setAgeRange(value as [number, number])}
              className="my-6"
            />
          </div>

          <Button 
            type="submit" 
            className="w-full md:w-auto bg-red-600 hover:bg-red-700"
          >
            <Search className="mr-2 h-4 w-4" />
            {t("donors.search.searchButton")}
          </Button>

          {/* Contact message */}
          <div className="mt-4 p-4 bg-red-50 border border-red-100 rounded-lg shadow-sm text-center">
            <p className="text-red-800">
              <span className="font-medium">Contact for more details: </span>
              <span className="text-red-900 font-bold">9429427319</span>
            </p>
          </div>
        </form>
      </Form>
    </motion.div>
  );
}