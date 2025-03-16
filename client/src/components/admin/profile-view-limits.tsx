import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ProfileViewLimitsProps {
  userId: number;
  currentLimit?: number;
}

export default function ProfileViewLimits({ userId, currentLimit }: ProfileViewLimitsProps) {
  const [limit, setLimit] = useState(currentLimit?.toString() || "");
  const { toast } = useToast();

  const updateLimit = useMutation({
    mutationFn: async (newLimit: number) => {
      console.log('Making request to update view limit:', {
        userId,
        limit: newLimit
      });

      const response = await fetch(`/api/test/users/${userId}/view-limit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ limit: newLimit }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update view limit');
      }

      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Profile view limit updated successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newLimit = parseInt(limit);
    
    if (isNaN(newLimit) || newLimit < 0) {
      toast({
        title: "Error",
        description: "Please enter a valid number",
        variant: "destructive",
      });
      return;
    }

    updateLimit.mutate(newLimit);
  };

  return (
    <Card className="p-4">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center gap-2">
          <Eye className="w-4 h-4" />
          <h3 className="font-medium">Profile View Limit</h3>
        </div>
        
        <div className="flex items-center gap-2">
          <Input
            type="number"
            min="0"
            value={limit}
            onChange={(e) => setLimit(e.target.value)}
            placeholder="Enter view limit"
            className="max-w-[200px]"
          />
          <Button 
            type="submit"
            disabled={updateLimit.isPending}
          >
            Save
          </Button>
        </div>
      </form>
    </Card>
  );
}
