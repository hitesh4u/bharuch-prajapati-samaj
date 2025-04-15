import { useQuery } from "@tanstack/react-query";
import type { Donor, SearchDonor } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { apiRequest } from "@/lib/queryClient";
import { Phone, MapPin, Droplet, Calendar, User, Search } from "lucide-react";
import { motion } from "framer-motion";
import AnimatedCountBadge from "@/components/ui/animated-count-badge";

interface DonorListProps {
  searchCriteria: SearchDonor;
}

interface DonorResponse {
  donors: Donor[];
  message: string;
}

function maskPhoneNumber(phone: string): string {
  if (!phone) return "";
  if (phone.length <= 4) return phone;
  const firstTwo = phone.slice(0, 2);
  const lastTwo = phone.slice(-2);
  const maskedLength = phone.length - 4;
  const masked = "X".repeat(maskedLength);
  return `${firstTwo}${masked}${lastTwo}`;
}

interface BloodTypeDisplayProps {
  bloodType: string;
}

function BloodTypeDisplay({ bloodType }: BloodTypeDisplayProps) {
  return (
    <motion.div
      initial={{ scale: 0.9 }}
      animate={{ scale: 1 }}
      className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 rounded-full"
    >
      <Droplet className="h-4 w-4 text-red-500 fill-red-500" />
      <span className="text-red-600 font-semibold text-sm">{bloodType}</span>
    </motion.div>
  );
}

export default function DonorList({ searchCriteria }: DonorListProps) {
  // Check if search criteria is empty
  const hasSearchCriteria = Object.keys(searchCriteria).length > 0 && 
    Object.values(searchCriteria).some(value => 
      value !== undefined && 
      value !== "" && 
      (typeof value !== 'object' || 
        (value && Object.values(value).some(v => v !== undefined && v !== "")))
    );
    
  console.log("Search criteria check:", { 
    searchCriteria, 
    hasSearchCriteria, 
    criteriaKeys: Object.keys(searchCriteria)
  });
  
  // Fetch all donors when no search criteria is provided
  const { data: allDonorsData, isLoading: isLoadingAll } = useQuery<Donor[]>({
    queryKey: ["/api/donors"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/donors");
      return res.json();
    },
    // Only fetch all donors when no search criteria is provided
    enabled: !hasSearchCriteria,
  });
  
  // Fetch donors by search criteria
  const { data: searchData, isLoading: isLoadingSearch } = useQuery<DonorResponse>({
    queryKey: ["/api/donors/search", searchCriteria],
    queryFn: async () => {
      console.log("Making POST request to /api/donors/search", searchCriteria);
      const res = await apiRequest("POST", "/api/donors/search", searchCriteria);
      return res.json();
    },
    // Only fetch when search criteria is provided
    enabled: hasSearchCriteria,
  });
  
  // Determine the donors to display and loading state
  const isLoading = hasSearchCriteria ? isLoadingSearch : isLoadingAll;
  const donors = hasSearchCriteria ? (searchData?.donors || []) : (allDonorsData || []);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Search className="h-5 w-5 text-red-500" />
            <h2 className="text-lg font-semibold">
              {hasSearchCriteria ? "Searching Donors..." : "Loading Donors..."}
            </h2>
          </div>
          <div className="animate-pulse">
            <div className="h-6 w-24 bg-gray-200 rounded-full"></div>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="p-6 animate-pulse">
              <div className="flex items-start gap-4">
                <div className="h-16 w-16 rounded-full bg-gray-200"></div>
                <div className="flex-1 space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!donors?.length) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center py-12 bg-gray-50 rounded-lg"
      >
        <Droplet className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Donors Found</h3>
        <p className="text-muted-foreground">
          Try adjusting your search criteria to find more donors
        </p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Search className="h-5 w-5 text-red-500" />
          <h2 className="text-lg font-semibold">
            {hasSearchCriteria ? "Search Results" : "All Blood Donors"}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground mr-2">Found:</span>
          <AnimatedCountBadge count={donors.length} maxCount={100} />
          <span className="text-sm text-muted-foreground ml-1">
            {hasSearchCriteria ? "matching donors" : "donors"}
          </span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {donors.map((donor, index) => (
          <motion.div
            key={donor.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <h3 className="font-semibold text-lg">{donor.name}</h3>
                <BloodTypeDisplay bloodType={donor.bloodType} />
              </div>
              <div className="space-y-3 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-gray-500" />
                  <span>Age: {donor.age} | Sex: {donor.sex}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-gray-500" />
                  <span>{maskPhoneNumber(donor.contact)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-gray-500" />
                  <span>{donor.location}</span>
                </div>
                {donor.lastDonation && (
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <span>Last Donation: {donor.lastDonation}</span>
                  </div>
                )}
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}