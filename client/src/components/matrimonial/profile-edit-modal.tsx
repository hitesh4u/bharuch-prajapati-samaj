import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { type MatrimonialProfile } from "@shared/schema";
import { queryClient } from "@/lib/queryClient";
import TabbedEditForm from "./tabbed-edit-form";
import { useToast } from "@/hooks/use-toast";

interface ProfileEditModalProps {
  profileId: number | string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function ProfileEditModal({ 
  profileId, 
  open, 
  onOpenChange 
}: ProfileEditModalProps) {
  const { t } = useTranslation();
  const { toast } = useToast();
  
  // Track if the form was successfully submitted
  const [wasSubmitted, setWasSubmitted] = useState(false);
  
  // Reset the submitted state when modal opens
  useEffect(() => {
    if (open) {
      setWasSubmitted(false);
    }
  }, [open]);

  // Fetch profile data for editing
  const { data, isLoading, error } = useQuery({
    queryKey: ['/api/matrimonial/profiles', profileId.toString()],
    queryFn: async () => {
      const response = await fetch(`/api/matrimonial/profiles/${profileId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch profile');
      }
      return response.json();
    },
    enabled: open, // Only fetch when modal is open
  });

  // Handle successful form submission
  const handleSuccess = () => {
    setWasSubmitted(true);
    
    toast({
      title: t("matrimonial.profileUpdated", "Profile Updated"),
      description: t("matrimonial.profileUpdateSuccess", "Your profile has been successfully updated"),
      variant: "default",
    });
    
    // Invalidate queries to refresh data
    queryClient.invalidateQueries({
      queryKey: ['/api/matrimonial/profiles/user']
    });
    
    // Optionally close the modal after successful submission
    // onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px] md:max-w-[900px] max-h-[90vh] overflow-y-auto">
        <DialogHeader className="mb-4">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl">
              {t("matrimonial.editYourProfile", "Edit Your Profile")}
            </DialogTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onOpenChange(false)}
              className="h-8 w-8 rounded-full"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <DialogDescription>
            {t("matrimonial.editProfileDescription", "Make changes to your matrimonial profile information.")}
          </DialogDescription>
        </DialogHeader>
        
        {isLoading && (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2 text-muted-foreground">
              {t("matrimonial.loadingProfile", "Loading your profile...")}
            </span>
          </div>
        )}
        
        {error && (
          <div className="text-red-500 text-center py-8">
            {t("matrimonial.errorLoadingProfile", "Error loading profile. Please try again.")}
          </div>
        )}
        
        {data && !isLoading && (
          <TabbedEditForm 
            profileId={profileId} 
            onComplete={handleSuccess}
            isModal={true}
            onSuccess={handleSuccess}
            initialData={data.profile}
            key={`modal-edit-${profileId}`}
          />
        )}
        
        <DialogFooter className="flex justify-between items-center mt-4 gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            {wasSubmitted 
              ? t("matrimonial.close", "Close") 
              : t("matrimonial.cancel", "Cancel")
            }
          </Button>
          
          {wasSubmitted && (
            <div className="text-sm text-green-600 flex items-center gap-1">
              <div className="w-2 h-2 bg-green-600 rounded-full animate-pulse" />
              {t("matrimonial.changesSaved", "Changes saved successfully")}
            </div>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}