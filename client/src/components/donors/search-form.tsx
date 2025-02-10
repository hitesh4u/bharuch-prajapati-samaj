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

const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

interface SearchFormProps {
  onSearch: (criteria: SearchDonor) => void;
}

export default function SearchForm({ onSearch }: SearchFormProps) {
  const [ageRange, setAgeRange] = useState<[number, number]>([0, 100]);

  const form = useForm<SearchDonor>({
    resolver: zodResolver(searchDonorSchema),
    defaultValues: {
      bloodType: undefined,
      location: "",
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
      ageRange: {
        min: ageRange[0],
        max: ageRange[1],
      },
    };
    onSearch(searchData);
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSearch)}
        className="space-y-4"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <FormField
            control={form.control}
            name="bloodType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Blood Type</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value || "any"}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select blood type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="any">Any blood type</SelectItem>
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
            name="location"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Location</FormLabel>
                <FormControl>
                  <Input placeholder="Enter location" {...field} />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="sex"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Gender</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value || "any"}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="any">Any</SelectItem>
                    <SelectItem value="M">Male</SelectItem>
                    <SelectItem value="F">Female</SelectItem>
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />
        </div>

        <div className="space-y-2">
          <FormLabel>Age Range: {ageRange[0]} - {ageRange[1]}</FormLabel>
          <Slider
            defaultValue={[0, 100]}
            max={100}
            min={0}
            step={1}
            value={ageRange}
            onValueChange={setAgeRange}
            className="my-4"
          />
        </div>

        <Button type="submit" className="w-full md:w-auto">
          Search
        </Button>
      </form>
    </Form>
  );
}