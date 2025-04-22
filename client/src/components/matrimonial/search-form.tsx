import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { searchMatrimonialProfileSchema, type SearchMatrimonialProfile } from "@shared/schema";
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
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Search, Filter, RefreshCw } from "lucide-react";
import { useTranslation } from "react-i18next";

interface SearchFormProps {
  onSearch: (criteria: SearchMatrimonialProfile) => void;
  isSearching?: boolean;
}

const MARITAL_STATUS = ["single", "divorced", "widowed"];
const DEFAULT_AGE_RANGE: [number, number] = [18, 60];
const DEFAULT_VALUES = {
  name: undefined,
  contact: undefined,
  gender: undefined,
  maritalStatus: undefined,
  location: undefined,
  education: undefined,
  nativePlace: undefined,
  mosarPlace: undefined,
  ageRange: {
    min: DEFAULT_AGE_RANGE[0],
    max: DEFAULT_AGE_RANGE[1],
  },
};

export default function MatrimonialSearchForm({ onSearch, isSearching = false }: SearchFormProps) {
  const [ageRange, setAgeRange] = useState<[number, number]>(DEFAULT_AGE_RANGE);
  const { t } = useTranslation('matrimonial');

  const form = useForm<SearchMatrimonialProfile>({
    resolver: zodResolver(searchMatrimonialProfileSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const handleSearch = (data: SearchMatrimonialProfile) => {
    const searchData = {
      ...data,
      ageRange: {
        min: ageRange[0],
        max: ageRange[1],
      },
    };
    onSearch(searchData);
  };

  const resetForm = () => {
    form.reset(DEFAULT_VALUES);
    setAgeRange(DEFAULT_AGE_RANGE);
    onSearch({});
  };

  useEffect(() => {
    form.setValue("ageRange", {
      min: ageRange[0],
      max: ageRange[1],
    });
  }, [ageRange, form]);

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
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Filter className="h-5 w-5 text-red-500" />
              <h2 className="text-lg font-semibold">શોધ ફિલ્ટર્સ</h2>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={resetForm}
              className="text-muted-foreground hover:text-primary"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              ફિલ્ટર રીસેટ કરો
            </Button>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Name search field */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>નામ</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="નામ દ્વારા શોધો..." 
                      {...field} 
                      value={field.value || ''}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            {/* Mobile number search field */}
            <FormField
              control={form.control}
              name="contact"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>મોબાઈલ નંબર</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="મોબાઈલ નંબર દ્વારા શોધો..." 
                      {...field}
                      value={field.value || ''}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="gender"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>આ માટે શોધી રહ્યા છો</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="જાતિ પસંદ કરો" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="M">પુરુષ</SelectItem>
                      <SelectItem value="F">સ્ત્રી</SelectItem>
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="maritalStatus"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>વૈવાહિક સ્થિતિ</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="વૈવાહિક સ્થિતિ પસંદ કરો" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem key="single" value="single">અપરિણીત</SelectItem>
                      <SelectItem key="divorced" value="divorced">છૂટાછેડા લીધેલ</SelectItem>
                      <SelectItem key="widowed" value="widowed">વિધુર/વિધવા</SelectItem>
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>સ્થળ</FormLabel>
                  <FormControl>
                    <Input placeholder="સ્થળ દાખલ કરો" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="education"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>શિક્ષણ</FormLabel>
                  <FormControl>
                    <Input placeholder="શિક્ષણ દાખલ કરો" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="nativePlace"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>વતન</FormLabel>
                  <FormControl>
                    <Input placeholder="વતન દાખલ કરો" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="mosarPlace"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>મોસાળ</FormLabel>
                  <FormControl>
                    <Input placeholder="મોસાળ દાખલ કરો" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>

          <div className="space-y-4">
            <FormLabel>
              ઉંમર (વર્ષ): {ageRange[0]} - {ageRange[1]} વર્ષ
            </FormLabel>
            <Slider
              defaultValue={DEFAULT_AGE_RANGE}
              max={60}
              min={18}
              step={1}
              value={ageRange}
              onValueChange={(value) => setAgeRange(value as [number, number])}
              className="my-6"
            />
          </div>

          <Button
            type="submit"
            className="w-full md:w-auto bg-red-600 hover:bg-red-700"
            disabled={isSearching}
          >
            {isSearching ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                શોધી રહ્યા છીએ...
              </>
            ) : (
              <>
                <Search className="mr-2 h-4 w-4" />
                પ્રોફાઇલ શોધો
              </>
            )}
          </Button>
        </form>
      </Form>
    </motion.div>
  );
}