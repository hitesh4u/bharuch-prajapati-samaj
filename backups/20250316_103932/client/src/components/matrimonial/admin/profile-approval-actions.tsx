```tsx
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Check, X } from "lucide-react";

interface ProfileApprovalActionsProps {
  profileId: number;
}

export default function ProfileApprovalActions({ profileId }: ProfileApprovalActionsProps) {
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const { toast } = useToast();

  const approvalMutation = useMutation({
    mutationFn: async ({ isApproved, adminComment }: { isApproved: boolean; adminComment?: string }) => {
      const res = await apiRequest("POST", `/api/matrimonial/profiles/${profileId}/approve`, {
        isApproved,
        adminComment,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/matrimonial/profiles/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/matrimonial/profiles/rejected"] });
      toast({
        title: "Success",
        description: "Profile status updated successfully",
      });
      setIsRejectDialogOpen(false);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update profile status",
        variant: "destructive",
      });
    },
  });

  const handleApprove = () => {
    approvalMutation.mutate({ isApproved: true });
  };

  const handleReject = () => {
    if (!rejectReason.trim()) {
      toast({
        title: "Error",
        description: "Please provide a reason for rejection",
        variant: "destructive",
      });
      return;
    }
    approvalMutation.mutate({ isApproved: false, adminComment: rejectReason });
  };

  return (
    <div className="flex gap-2">
      <Button
        onClick={handleApprove}
        className="bg-green-600 hover:bg-green-700"
        disabled={approvalMutation.isPending}
      >
        <Check className="mr-2 h-4 w-4" />
        Approve
      </Button>

      <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
        <DialogTrigger asChild>
          <Button variant="destructive" disabled={approvalMutation.isPending}>
            <X className="mr-2 h-4 w-4" />
            Reject
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Profile</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Reason for Rejection</label>
              <Textarea
                placeholder="Please provide a reason for rejecting this profile"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
              />
            </div>
            <Button
              onClick={handleReject}
              variant="destructive"
              className="w-full"
              disabled={approvalMutation.isPending}
            >
              Confirm Rejection
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
```
