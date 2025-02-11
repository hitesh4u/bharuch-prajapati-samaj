import { useQuery } from "@tanstack/react-query";
import type { Donor, SearchDonor } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { apiRequest } from "@/lib/queryClient";
import { Phone, MapPin, Droplet, Calendar, User } from "lucide-react";
import { motion } from "framer-motion";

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
  const { data, isLoading } = useQuery<DonorResponse>({
    queryKey: ["/api/donors/search", searchCriteria],
    queryFn: async () => {
      const res = await apiRequest("POST", "/api/donors/search", searchCriteria);
      return res.json();
    },
  });

  const donors = data?.donors || [];

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="p-4 animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
            <div className="space-y-3">
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              <div className="h-4 bg-gray-200 rounded w-2/3"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          </Card>
        ))}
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

      {/* Contact message */}
      <div className="mt-8 p-4 bg-red-50 border border-red-100 rounded-lg shadow-sm text-center">
        <p className="text-red-800">
          <span className="font-medium">Contact for more details: </span>
          <span className="text-red-900 font-bold">9429427319</span>
        </p>
      </div>
    </div>
  );
}