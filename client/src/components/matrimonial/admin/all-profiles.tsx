import { useQuery, useMutation } from "@tanstack/react-query";
import type { MatrimonialProfile, SearchMatrimonialProfile } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { User, MapPin, GraduationCap, Briefcase, Eye, EyeOff, Search, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Avatar } from "@/components/ui/avatar";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import ProfileDetailsModal from "../profile-details-modal";
import AnimatedCountBadge from "@/components/ui/animated-count-badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import EditProfileModal from "./edit-profile-modal";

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

export default function AllProfiles() {
  const { data: profiles, isLoading } = useQuery<MatrimonialProfile[]>({
    queryKey: ["/api/matrimonial/profiles/admin/all"],
  });

  const { t } = useTranslation();
  const { toast } = useToast();
  const [selectedProfile, setSelectedProfile] = useState<MatrimonialProfile | null>(null);
  const [editingProfile, setEditingProfile] = useState<MatrimonialProfile | null>(null);
  const [filters, setFilters] = useState({
    name: "",
    gender: "all",
    location: "",
    maritalStatus: "all",
    visibilityStatus: "all",
  });

  const visibilityMutation = useMutation({
    mutationFn: async ({ id, isVisible }: { id: number; isVisible: boolean }) => {
      const res = await apiRequest("POST", `/api/matrimonial/profiles/${id}/visibility`, {
        isVisible,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/matrimonial/profiles/admin/all"] });
      queryClient.invalidateQueries({ queryKey: ["/api/matrimonial/profiles/search"] });
      toast({
        title: "Success",
        description: "Profile visibility updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update profile visibility",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("DELETE", `/api/matrimonial/profiles/${id}`);
      if (!res.ok) {
        throw new Error("Failed to archive profile");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/matrimonial/profiles/admin/all"] });
      queryClient.invalidateQueries({ queryKey: ["/api/matrimonial/profiles/archived"] });
      toast({
        title: "Success",
        description: "Profile archived successfully",
      });
    },
    onError: (error: Error) => {
      console.error("Archive error:", error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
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
    if (filters.visibilityStatus === "visible" && !profile.isVisible) {
      return false;
    }
    if (filters.visibilityStatus === "hidden" && profile.isVisible) {
      return false;
    }
    return true;
  });

  if (isLoading) {
    return (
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
    );
  }

  if (!profiles?.length) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg">
        <User className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Profiles Found</h3>
        <p className="text-muted-foreground">
          There are no matrimonial profiles in the system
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
          <div>
            <Select
              value={filters.visibilityStatus}
              onValueChange={(value) => setFilters(prev => ({ ...prev, visibilityStatus: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Visibility Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Profiles</SelectItem>
                <SelectItem value="visible">Visible Only</SelectItem>
                <SelectItem value="hidden">Hidden Only</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {/* Header Section */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Eye className="h-5 w-5 text-orange-500" />
          <h2 className="text-lg font-semibold">All Profiles</h2>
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
            <Card className={`p-6 ${!profile.isVisible ? 'bg-gray-50' : ''}`}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-4">
                  <Avatar className="h-16 w-16">
                    {profile.profilePhoto ? (
                      <img src={profile.profilePhoto} alt={profile.name} className="rounded-full" />
                    ) : (
                      <User className="h-8 w-8" />
                    )}
                  </Avatar>
                  <div>
                    <Button
                      variant="link"
                      className="p-0 h-auto font-semibold text-lg hover:text-red-600"
                      onClick={() => setSelectedProfile(profile)}
                    >
                      {profile.name}
                    </Button>
                    <p className="text-sm text-muted-foreground">
                      {calculateAge(new Date(profile.birthDate))} years | {profile.maritalStatus}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setEditingProfile(profile)}
                    className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                  >
                    Edit
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    {profile.isVisible ? 'Visible' : 'Hidden'}
                  </span>
                  <Switch
                    checked={profile.isVisible}
                    onCheckedChange={(checked) =>
                      visibilityMutation.mutate({ id: profile.id, isVisible: checked })
                    }
                  />
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Archive Profile</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to archive {profile.name}'s profile? The profile will be moved to the archived section.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          className="bg-red-600 hover:bg-red-700"
                          onClick={() => deleteMutation.mutate(profile.id)}
                        >
                          Archive Profile
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>

              <div className="space-y-3 text-sm text-muted-foreground">
                <div className="flex items-center gap-4">
                  <span className="px-2 py-1 rounded-full bg-blue-100 text-blue-800">
                    {profile.bloodGroup || 'Blood Group: N/A'}
                  </span>
                  <span className="px-2 py-1 rounded-full bg-green-100 text-green-800">
                    {profile.weight || 'Weight: N/A'}
                  </span>
                  {profile.isVegetarian && (
                    <span className="px-2 py-1 rounded-full bg-emerald-100 text-emerald-800">
                      Vegetarian
                    </span>
                  )}
                </div>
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
                <div className="mt-4 pt-4 border-t">
                  <h4 className="font-medium mb-2">Family Information</h4>
                  <div className="grid gap-2">
                    {profile.fatherName && (
                      <div>
                        <span className="font-medium">Father:</span> {profile.fatherName}
                        {profile.fatherOccupation && ` (${profile.fatherOccupation})`}
                      </div>
                    )}
                    {profile.motherName && (
                      <div>
                        <span className="font-medium">Mother:</span> {profile.motherName}
                        {profile.motherOccupation && ` (${profile.motherOccupation})`}
                      </div>
                    )}
                    {profile.siblings && profile.siblings.length > 0 && (
                      <div>
                        <span className="font-medium">Siblings:</span>
                        <div className="ml-4 space-y-1">
                          {profile.siblings.map((sibling, idx) => (
                            <div key={idx}>
                              {sibling.name} - {sibling.occupation}
                              {sibling.isMarried ? ' (Married)' : ' (Single)'}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t">
                <div className="flex items-center gap-2 text-sm">
                  <span className={`px-2 py-1 rounded-full ${
                    profile.isApproved
                      ? 'bg-green-100 text-green-800'
                      : profile.isRejected
                      ? 'bg-red-100 text-red-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {profile.isApproved
                      ? 'Approved'
                      : profile.isRejected
                      ? 'Rejected'
                      : 'Pending'}
                  </span>
                  {profile.adminComment && (
                    <span className="text-muted-foreground">
                      Comment: {profile.adminComment}
                    </span>
                  )}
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
      {editingProfile && (
        <EditProfileModal
          profile={editingProfile}
          open={!!editingProfile}
          onOpenChange={(open) => !open && setEditingProfile(null)}
        />
      )}
    </div>
  );
}