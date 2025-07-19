import { useQuery, useMutation } from "@tanstack/react-query";
import type { MatrimonialProfile } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { User, MapPin, GraduationCap, Briefcase, Eye, Search, Trash2, Edit, ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Avatar } from "@/components/ui/avatar";
import { useState, useEffect, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import ProfileDetailsModal from "../profile-details-modal";
import EditProfileForm from "./edit-profile-form";
import SetProfilePicture from "./set-profile-picture";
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

interface PaginatedResponse {
  profiles: MatrimonialProfile[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export default function AllProfiles() {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(5); // Reduced page size for faster loading
  const [filters, setFilters] = useState({
    name: "",
    gender: "all",
    location: "",
    maritalStatus: "all",
    visibilityStatus: "all",
    paymentStatus: "all",
    approvalStatus: "all",
  });
  
  // Debounced search to avoid too many API calls
  const [debouncedFilters, setDebouncedFilters] = useState(filters);
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedFilters(filters);
      setCurrentPage(1); // Reset to first page when filters change
    }, 500);
    
    return () => clearTimeout(timer);
  }, [filters]);
  
  const { data: response, isLoading, error } = useQuery<PaginatedResponse>({
    queryKey: ["/api/matrimonial/profiles/admin/all", currentPage, debouncedFilters],
    queryFn: async () => {
      console.log(`Fetching admin profiles - Page ${currentPage}, Size ${pageSize}...`);
      
      // Build query parameters
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: pageSize.toString(),
      });
      
      // Add filters only if they're not "all" or empty
      if (debouncedFilters.name) params.append('name', debouncedFilters.name);
      if (debouncedFilters.gender !== 'all') params.append('gender', debouncedFilters.gender);
      if (debouncedFilters.location) params.append('location', debouncedFilters.location);
      if (debouncedFilters.maritalStatus !== 'all') params.append('maritalStatus', debouncedFilters.maritalStatus);
      if (debouncedFilters.visibilityStatus !== 'all') params.append('visibilityStatus', debouncedFilters.visibilityStatus);
      if (debouncedFilters.paymentStatus !== 'all') params.append('paymentStatus', debouncedFilters.paymentStatus);
      if (debouncedFilters.approvalStatus !== 'all') params.append('approvalStatus', debouncedFilters.approvalStatus);
      
      const res = await apiRequest("GET", `/api/matrimonial/profiles/admin/all?${params.toString()}`);
      
      if (!res.ok) {
        console.error("Admin profiles API error:", res.status, res.statusText);
        const errorData = await res.json().catch(() => ({ error: "Unknown error" }));
        console.error("Error details:", errorData);
        throw new Error(`${errorData.message || errorData.error || res.statusText}`);
      }
      
      const data = await res.json();
      console.log("Admin profiles received:", data?.profiles?.length || 0, "profiles for page", currentPage, "total:", data?.total);
      return data;
    },
    keepPreviousData: true, // Keep previous data while loading new page
  });

  const { t } = useTranslation();
  const { toast } = useToast();
  const [selectedProfile, setSelectedProfile] = useState<MatrimonialProfile | null>(null);
  const [profileToEdit, setProfileToEdit] = useState<MatrimonialProfile | null>(null);
  
  const profiles = response?.profiles || [];
  const total = response?.total || 0;
  const totalPages = response?.totalPages || 1;
  const hasNext = response?.hasNext || false;
  const hasPrevious = response?.hasPrevious || false;

  const visibilityMutation = useMutation({
    mutationFn: async ({ id, isVisible }: { id: number; isVisible: boolean }) => {
      const res = await apiRequest("POST", `/api/matrimonial/profiles/${id}/visibility`, {
        isVisible,
      });
      if (!res.ok) {
        throw new Error("Failed to update visibility");
      }
      return res.json();
    },
    onMutate: async ({ id, isVisible }) => {
      await queryClient.cancelQueries({ queryKey: ["/api/matrimonial/profiles/admin/all"] });
      const previousProfiles = queryClient.getQueryData<MatrimonialProfile[]>(["/api/matrimonial/profiles/admin/all"]);
      queryClient.setQueryData<MatrimonialProfile[]>(["/api/matrimonial/profiles/admin/all"], (old) => {
        if (!old) return [];
        return old.map((profile) =>
          profile.id === id ? { ...profile, isVisible } : profile
        );
      });
      return { previousProfiles };
    },
    onError: (err: any, variables, context) => {
      if (context?.previousProfiles) {
        queryClient.setQueryData(["/api/matrimonial/profiles/admin/all"], context.previousProfiles);
      }
      
      // Handle specific validation error from backend
      let errorMessage = "Failed to update profile visibility";
      if (err.message && err.message.includes("Cannot hide approved profiles")) {
        errorMessage = "Cannot hide approved profiles with verified payments";
      }
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/matrimonial/profiles/admin/all"] });
      queryClient.invalidateQueries({ queryKey: ["/api/matrimonial/profiles/search"] });
      toast({
        title: "Success",
        description: "Profile visibility updated successfully",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("DELETE", `/api/matrimonial/profiles/${id}`);
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({ error: "Failed to delete profile" }));
        throw new Error(errorData.error || "Failed to delete profile");
      }
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/matrimonial/profiles/admin/all"] });
      queryClient.invalidateQueries({ queryKey: ["/api/matrimonial/profiles/search"] });
      toast({
        title: "Success",
        description: `Profile "${data?.deletedProfile?.name}" deleted successfully`,
      });
    },
    onError: (error: Error) => {
      console.error("Delete error:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to delete profile",
        variant: "destructive",
      });
    },
  });

  // Server-side filtering is now handled in the API, no need for client-side filtering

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

  if (error) {
    return (
      <div className="text-center py-12 bg-red-50 rounded-lg border border-red-200">
        <User className="mx-auto h-12 w-12 text-red-400 mb-4" />
        <h3 className="text-lg font-medium text-red-900 mb-2">Error Loading Profiles</h3>
        <p className="text-red-600 mb-4">
          {error.message || "Failed to load matrimonial profiles"}
        </p>
        <Button 
          onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/matrimonial/profiles/admin/all"] })}
          variant="outline"
          className="border-red-300 text-red-700 hover:bg-red-100"
        >
          Try Again
        </Button>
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
      <Card className="p-4 mb-6">
        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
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
          <div>
            <Select
              value={filters.paymentStatus}
              onValueChange={(value) => setFilters(prev => ({ ...prev, paymentStatus: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Payment Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Payments</SelectItem>
                <SelectItem value="verified">Verified</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Select
              value={filters.approvalStatus}
              onValueChange={(value) => setFilters(prev => ({ ...prev, approvalStatus: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Approval Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Approvals</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Eye className="h-5 w-5 text-orange-500" />
          <h2 className="text-lg font-semibold">All Profiles</h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground mr-2">Total Profiles:</span>
          <AnimatedCountBadge count={total} maxCount={100} />
          <span className="text-sm text-muted-foreground ml-2">
            (Page {currentPage} of {totalPages})
          </span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {profiles?.map((profile, index) => (
          <motion.div
            key={profile.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="p-5 hover:shadow-md transition-shadow duration-200">
              <div className="mb-3">
                {/* Header with visibility toggle */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    <Avatar className="h-10 w-10 rounded-full border border-gray-200">
                      {profile.profilePhoto ? (
                        <img src={profile.profilePhoto} alt={profile.name} className="rounded-full object-cover" />
                      ) : (
                        <User className="h-5 w-5" />
                      )}
                    </Avatar>
                    <div className="text-sm text-muted-foreground">
                      {profile.isVisible ? 'Visible' : 'Hidden'}
                    </div>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div>
                            <Switch
                              checked={Boolean(profile.isVisible)}
                              onCheckedChange={(checked: boolean) => {
                                // Check if trying to hide an approved paid profile
                                if (!checked && 
                                    profile.status === 'approved' && 
                                    (profile.paymentStatus === 'paid' || profile.paymentStatus === 'verified')) {
                                  toast({
                                    title: "Cannot Hide Profile",
                                    description: "This profile has been paid for and approved. Cannot hide approved profiles with verified payments.",
                                    variant: "destructive",
                                  });
                                  return;
                                }
                                visibilityMutation.mutate({ id: profile.id, isVisible: checked });
                              }}
                              disabled={visibilityMutation.isPending}
                              className="scale-80"
                            />
                          </div>
                        </TooltipTrigger>
                        {profile.status === 'approved' && 
                         (profile.paymentStatus === 'paid' || profile.paymentStatus === 'verified') && (
                          <TooltipContent>
                            <p>Cannot hide approved profiles with verified payments</p>
                          </TooltipContent>
                        )}
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                </div>
                
                {/* Profile name and info */}
                <div>
                  <Button
                    variant="link"
                    className="p-0 h-auto font-semibold text-lg text-gray-900 hover:text-primary truncate max-w-full"
                    onClick={() => setSelectedProfile(profile)}
                  >
                    {profile.name}
                  </Button>
                  <p className="text-sm text-muted-foreground">
                    {calculateAge(new Date(profile.birthDate))} years | {profile.maritalStatus}
                  </p>
                </div>
                
                {/* Mangal/Shani tags */}
                <div className="flex items-center gap-2 mt-2">
                  {profile.isMangar && (
                    <span className="px-2 py-0.5 bg-green-100 text-green-800 rounded-md text-xs">
                      Mangal
                    </span>
                  )}
                  {profile.isSani && (
                    <span className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded-md text-xs">
                      Shani
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-3">
                <div className="flex items-center gap-2 overflow-hidden">
                  <GraduationCap className="h-4 w-4 text-gray-500 flex-shrink-0" />
                  <span className="text-sm truncate">{profile.education}</span>
                </div>
                <div className="flex items-center gap-2 overflow-hidden">
                  <Briefcase className="h-4 w-4 text-gray-500 flex-shrink-0" />
                  <span className="text-sm truncate">{profile.occupation}</span>
                </div>
                <div className="flex items-center gap-2 overflow-hidden">
                  <MapPin className="h-4 w-4 text-gray-500 flex-shrink-0" />
                  <span className="text-sm truncate">{profile.location}</span>
                </div>
                <div className="flex items-center gap-2 overflow-hidden">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-500 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 6v12m-8-6h16" />
                  </svg>
                  <span className="text-sm truncate">{profile.income}</span>
                </div>
              </div>
              
              <div className="mt-3 border-t pt-3 flex justify-end gap-2">
                <SetProfilePicture profile={profile} />
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 px-3 border-gray-200"
                  onClick={() => setProfileToEdit(profile)}
                >
                  Edit
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 px-3 text-red-500 border-gray-200"
                    >
                      Delete
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Profile</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to permanently delete {profile.name}'s profile? This action cannot be undone and will remove all associated data including profile views and payment records.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        className="bg-red-600 hover:bg-red-700"
                        onClick={() => deleteMutation.mutate(profile.id)}
                        disabled={deleteMutation.isPending}
                      >
                        {deleteMutation.isPending ? "Deleting..." : "Delete Profile"}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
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
      
      {/* Enhanced Pagination Controls */}
      {total > 0 && (
        <div className="flex justify-center items-center gap-4 mt-8 pt-6 border-t">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={!hasPrevious || isLoading}
            className="flex items-center gap-2"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">
              Page {currentPage} of {totalPages}
            </span>
            <span className="text-sm text-gray-500">
              • Showing {profiles.length} of {total} profiles
            </span>
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={!hasNext || isLoading}
            className="flex items-center gap-2"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
      
      {/* Performance indicator */}
      {isLoading && (
        <div className="flex justify-center items-center mt-4">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-orange-500"></div>
          <span className="ml-2 text-sm text-gray-600">Loading profiles...</span>
        </div>
      )}

      {profileToEdit && (
        <EditProfileForm 
          profile={profileToEdit}
          open={!!profileToEdit}
          onOpenChange={(open) => !open && setProfileToEdit(null)}
        />
      )}
    </div>
  );
}