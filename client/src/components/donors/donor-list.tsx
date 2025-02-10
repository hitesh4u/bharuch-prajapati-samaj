import { useQuery } from "@tanstack/react-query";
import type { Donor, SearchDonor } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { apiRequest } from "@/lib/queryClient";
import { Phone, MapPin, Droplet, Calendar, User } from "lucide-react";

interface DonorListProps {
  searchCriteria: SearchDonor;
}

export default function DonorList({ searchCriteria }: DonorListProps) {
  const { data: donors, isLoading } = useQuery<Donor[]>({
    queryKey: ["/api/donors/search", searchCriteria],
    queryFn: async () => {
      const res = await apiRequest("POST", "/api/donors/search", searchCriteria);
      return res.json();
    },
  });

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!donors?.length) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No donors found matching your criteria
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {donors.map((donor) => (
        <Card key={donor.id} className="p-4">
          <h3 className="font-semibold text-lg mb-2">{donor.name}</h3>
          <div className="space-y-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Droplet className="h-4 w-4" />
              <span>Blood Type: {donor.bloodType}</span>
            </div>
            <div className="flex items-center gap-2">
              <User className="h-4 w-4" />
              <span>Age: {donor.age} | Sex: {donor.sex}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4" />
              <span>{donor.contact}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              <span>{donor.location}</span>
            </div>
            {donor.lastDonation && (
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>Last Donation: {donor.lastDonation}</span>
              </div>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
}