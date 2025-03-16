import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface MatrimonialVisibilityResponse {
  visible: boolean;
}

export default function MatrimonialVisibilitySettings() {
  const { toast } = useToast();
  const [isVisible, setIsVisible] = useState<boolean>(true); // Initialize as true by default

  // Query the current visibility setting
  const { data, isLoading } = useQuery<MatrimonialVisibilityResponse>({
    queryKey: ["/api/settings/matrimonial-visibility"],
    gcTime: 0,
    retry: false,
    onSuccess: (data) => {
      // Update local state when data is fetched
      if (data?.visible !== undefined) {
        setIsVisible(data.visible);
      }
    },
  });

  const updateVisibilityMutation = useMutation({
    mutationFn: async (visible: boolean) => {
      const res = await apiRequest("POST", "/api/settings/matrimonial-visibility", { visible });
      return res.json();
    },
    onSuccess: (data) => {
      // Update local state with server response
      if (data?.visible !== undefined) {
        setIsVisible(data.visible);
      }

      // Invalidate and refetch all related queries
      queryClient.invalidateQueries({ 
        queryKey: ["/api/settings/matrimonial-visibility"]
      });

      // Force refetch of the nav component's query
      queryClient.refetchQueries({ 
        queryKey: ["/api/settings/matrimonial-visibility"]
      });

      toast({
        title: "Success",
        description: `Matrimonial link visibility updated successfully`,
      });
    },
    onError: (error: Error) => {
      // Revert local state on error
      setIsVisible(!isVisible);
      toast({
        title: "Error",
        description: error.message || "Failed to update matrimonial link visibility",
        variant: "destructive",
      });
    },
  });

  const handleToggle = (checked: boolean) => {
    setIsVisible(checked);
    updateVisibilityMutation.mutate(checked);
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
      <h3 className="text-lg font-semibold mb-4">Matrimonial Link Visibility</h3>
      <p className="text-sm text-muted-foreground mb-4">
        Control the visibility of the matrimonial link in the navigation menu
      </p>

      <div className="flex items-center space-x-2">
        <Switch
          id="matrimonial-visibility"
          checked={isVisible}
          onCheckedChange={handleToggle}
          disabled={updateVisibilityMutation.isPending}
        />
        <Label htmlFor="matrimonial-visibility">
          {isVisible ? "Visible to all users" : "Hidden from navigation"}
        </Label>
        {updateVisibilityMutation.isPending && (
          <RefreshCw className="h-4 w-4 animate-spin ml-2" />
        )}
      </div>
    </Card>
  );
}