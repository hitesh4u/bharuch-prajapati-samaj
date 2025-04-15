import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Filter } from "lucide-react";
import { useTranslation } from "react-i18next";
import { SearchDonor } from "@shared/schema";

const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

interface SearchFormProps {
  onSearch: (criteria: SearchDonor) => void;
}

export default function SearchForm({ onSearch }: SearchFormProps) {
  const [name, setName] = useState("");
  const [bloodType, setBloodType] = useState<string>("any");
  const { t } = useTranslation();

  const handleSearch = () => {
    console.log("Simple search form submitted with:", { name, bloodType });
    
    // Create a clean search object
    const searchData: SearchDonor = {};
    
    // Only include fields with meaningful values
    if (name && name.trim() !== "") {
      searchData.name = name.trim();
    }
    
    if (bloodType && bloodType !== "any") {
      searchData.bloodType = bloodType;
    }
    
    console.log("Processed search criteria:", searchData);
    onSearch(searchData);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="bg-white rounded-lg shadow-lg p-6 space-y-6">
        <div className="flex items-center gap-2 mb-6">
          <Filter className="h-5 w-5 text-red-500" />
          <h2 className="text-lg font-semibold">Search Blood Donors</h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium">Name</label>
            <Input 
              placeholder="Enter donor name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Blood Type</label>
            <Select
              value={bloodType}
              onValueChange={setBloodType}
            >
              <SelectTrigger className="h-10">
                <SelectValue placeholder="Select blood type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any Blood Type</SelectItem>
                {BLOOD_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button 
          type="button" 
          className="w-full md:w-auto bg-red-600 hover:bg-red-700 mt-6"
          onClick={handleSearch}
        >
          <Search className="mr-2 h-4 w-4" />
          Search Donors
        </Button>

        {/* Contact message */}
        <div className="mt-4 p-4 bg-red-50 border border-red-100 rounded-lg shadow-sm text-center">
          <p className="text-red-800">
            <span className="font-medium">Contact for more details: </span>
            <span className="text-red-900 font-bold">9429427319</span>
          </p>
        </div>
      </div>
    </motion.div>
  );
}