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
  profile: MatrimonialProfile;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved?: () => void;
}

export default function ProfileEditModal({ 
  profile, 
  open, 
  onOpenChange,
  onSaved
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
    
    // Call the onSaved callback if provided
    if (onSaved) {
      onSaved();
    }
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
        
        <TabbedEditForm 
          profileId={profile.id} 
          onComplete={handleSuccess}
          isModal={true}
          onSuccess={handleSuccess}
          initialData={profile}
          key={`modal-edit-${profile.id}`}
        />
        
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