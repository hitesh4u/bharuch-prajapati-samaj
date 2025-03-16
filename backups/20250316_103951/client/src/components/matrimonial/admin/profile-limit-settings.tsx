import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ProfileViewLimitResponse {
  limit: number;
}

export default function ProfileLimitSettings() {
  const { toast } = useToast();
  const [newLimit, setNewLimit] = useState<string>("");

  const { data, isLoading } = useQuery<ProfileViewLimitResponse>({
    queryKey: ["/api/settings/profile-view-limit"],
    staleTime: 0, // Consider data immediately stale
    cacheTime: 1000 * 60, // Cache for 1 minute only
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const updateLimitMutation = useMutation({
    mutationFn: async (limit: number) => {
      const res = await apiRequest("POST", "/api/settings/profile-view-limit", { limit });
      return res.json();
    },
    onSuccess: () => {
      // Invalidate all relevant queries
      queryClient.invalidateQueries({ queryKey: ["/api/settings/profile-view-limit"] });
      queryClient.invalidateQueries({ queryKey: ["/api/matrimonial/profiles"] });

      // Force refetch for all profile-related queries
      queryClient.refetchQueries({ 
        queryKey: ["/api/matrimonial/profiles"],
        exact: false,
        type: 'all'
      });

      toast({
        title: "Success",
        description: "Profile view limit updated successfully",
      });
      setNewLimit("");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update profile view limit",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const limit = parseInt(newLimit);
    if (isNaN(limit) || limit < 0) {
      toast({
        title: "Invalid input",
        description: "Please enter a valid positive number",
        variant: "destructive",
      });
      return;
    }
    updateLimitMutation.mutate(limit);
  };

  if (isLoading) {
    return (
      <Card className="p-6 animate-pulse">
        <div className="space-y-4">
          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">Profile View Limit Settings</h3>
      <p className="text-sm text-muted-foreground mb-4">
        Set the maximum number of profiles a user can view. Current limit: {data?.limit || 3} profiles
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-col space-y-1.5">
          <Label htmlFor="limit">New Profile View Limit</Label>
          <Input
            id="limit"
            type="number"
            value={newLimit}
            onChange={(e) => setNewLimit(e.target.value)}
            min="0"
            placeholder="Enter new limit"
          />
        </div>

        <Button 
          type="submit"
          disabled={updateLimitMutation.isPending}
          className="w-full md:w-auto"
        >
          {updateLimitMutation.isPending ? (
            <>
              <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
              Updating...
            </>
          ) : (
            "Update Limit"
          )}
        </Button>
      </form>
    </Card>
  );
}