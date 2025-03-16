import { useQuery } from "@tanstack/react-query";
import type { MatrimonialProfile } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { User, MapPin, GraduationCap, Briefcase, Archive, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Avatar } from "@/components/ui/avatar";
import { useState } from "react";
import ProfileDetailsModal from "../profile-details-modal";
import AnimatedCountBadge from "@/components/ui/animated-count-badge";

const MARITAL_STATUS = ["single", "divorced", "widowed"];

function calculateAge(birthDate: Date): number {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }

  return age;
}

export default function ArchivedProfiles() {
  const { data: profiles, isLoading, isError, error } = useQuery<MatrimonialProfile[]>({
    queryKey: ["/api/matrimonial/profiles/archived"],
    retry: 2
  });

  const { t } = useTranslation();
  const [selectedProfile, setSelectedProfile] = useState<MatrimonialProfile | null>(null);
  const [filters, setFilters] = useState({
    name: "",
    gender: "all",
    location: "",
    maritalStatus: "all",
  });

  const filteredProfiles = profiles?.filter(profile => {
    if (filters.name && !profile.name.toLowerCase().includes(filters.name.toLowerCase())) {
      return false;
    }
    if (filters.gender !== "all" && profile.gender !== filters.gender) {
      return false;
    }
    if (filters.location && !profile.location.toLowerCase().includes(filters.location.toLowerCase())) {
      return false;
    }
    if (filters.maritalStatus !== "all" && profile.maritalStatus !== filters.maritalStatus) {
      return false;
    }
    return true;
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg">
        <Archive className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Profiles</h3>
        <p className="text-muted-foreground">
          {error?.message || "Failed to load archived profiles"}
        </p>
      </div>
    );
  }

  if (!profiles?.length) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg">
        <Archive className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Archived Profiles</h3>
        <p className="text-muted-foreground">
          There are no archived profiles in the system
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Filter Section */}
      <Card className="p-4 mb-6">
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <Input
              placeholder="Search by name..."
              value={filters.name}
              onChange={(e) => setFilters(prev => ({ ...prev, name: e.target.value }))}
              className="w-full"
            />
          </div>
          <div>
            <Select
              value={filters.gender}
              onValueChange={(value) => setFilters(prev => ({ ...prev, gender: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Select Gender" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Genders</SelectItem>
                <SelectItem value="M">Male</SelectItem>
                <SelectItem value="F">Female</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Input
              placeholder="Filter by location..."
              value={filters.location}
              onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value }))}
              className="w-full"
            />
          </div>
          <div>
            <Select
              value={filters.maritalStatus}
              onValueChange={(value) => setFilters(prev => ({ ...prev, maritalStatus: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Marital Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                {MARITAL_STATUS.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {/* Header Section */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Archive className="h-5 w-5 text-orange-500" />
          <h2 className="text-lg font-semibold">Archived Profiles</h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground mr-2">Filtered Results:</span>
          <AnimatedCountBadge count={filteredProfiles?.length || 0} maxCount={100} />
        </div>
      </div>

      {/* Profiles Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {filteredProfiles?.map((profile, index) => (
          <motion.div
            key={profile.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="p-6 bg-gray-50">
              <div className="flex items-start gap-4">
                <Avatar className="h-16 w-16">
                  {profile.profilePhoto ? (
                    <img src={profile.profilePhoto} alt={profile.name} className="rounded-full" />
                  ) : (
                    <User className="h-8 w-8" />
                  )}
                </Avatar>
                <div>
                  <button
                    className="font-semibold text-lg hover:text-red-600"
                    onClick={() => setSelectedProfile(profile)}
                  >
                    {profile.name}
                  </button>
                  <p className="text-sm text-muted-foreground">
                    {calculateAge(new Date(profile.birthDate))} years | {profile.maritalStatus}
                  </p>
                </div>
              </div>

              <div className="space-y-3 text-sm text-muted-foreground mt-4">
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-gray-500" />
                  <span>{profile.education}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-gray-500" />
                  <span>{profile.occupation} | {profile.income}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-gray-500" />
                  <span>{profile.location}</span>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {selectedProfile && (
        <ProfileDetailsModal
          profile={selectedProfile}
          open={!!selectedProfile}
          onOpenChange={(open) => !open && setSelectedProfile(null)}
          showFullContactInfo={true}
        />
      )}
    </div>
  );
}