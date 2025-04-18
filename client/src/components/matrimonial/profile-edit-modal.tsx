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
import { Loader2, Save, X, CheckCircle2 } from "lucide-react";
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
    
    // Automatically close the modal after a delay
    setTimeout(() => {
      onOpenChange(false);
    }, 1500); // Close after 1.5 seconds to show the success message
  };

  // Prevent automatic close of the dialog when clicking outside
  const handleOpenChange = (newOpenState: boolean) => {
    // Only allow closing if we're not in the middle of submitting
    if (wasSubmitted || newOpenState === true) {
      onOpenChange(newOpenState);
    } else {
      // Prevent closing if form is dirty and not yet submitted
      const confirmClose = window.confirm(t("matrimonial.confirmClose", "Are you sure you want to close? Your changes will be lost."));
      if (confirmClose) {
        onOpenChange(false);
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent 
        className="w-[95vw] sm:max-w-[800px] md:max-w-[900px] max-h-[95vh] overflow-y-auto p-3 sm:p-6" 
        onPointerDownOutside={(e) => e.preventDefault()}
      >
        <DialogHeader className="mb-2 sm:mb-4">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg sm:text-xl">
              {t("matrimonial.editYourProfile", "Edit Your Profile")}
            </DialogTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleOpenChange(false);
              }}
              className="h-8 w-8 rounded-full"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <DialogDescription className="text-sm">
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
        
        {/* Only show the footer with buttons, not duplicating the save button */}
        <DialogFooter className="flex justify-between items-center mt-4 gap-2">
          {wasSubmitted ? (
            <>
              <div className="py-2 px-3 rounded-md bg-green-50 border border-green-200 text-sm text-green-700 flex items-center gap-2 animate-fadeIn">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
                <span className="font-medium">{t("matrimonial.changesSaved", "Changes saved successfully")}</span>
              </div>
              
              <Button
                type="button"
                variant="default"
                className="bg-green-600 hover:bg-green-700 text-white"
                onClick={() => onOpenChange(false)}
              >
                {t("matrimonial.close", "Close")}
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                {t("matrimonial.cancel", "Cancel")}
              </Button>
              
              <Button
                type="button"
                variant="default"
                size="lg"
                className="bg-primary hover:bg-primary/90"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  // Directly create and dispatch a submit event on the form
                  const formElement = document.querySelector('.profile-edit-form');
                  if (formElement) {
                    console.log("Submitting form from modal button");
                    const submitEvent = new Event('submit', { bubbles: true, cancelable: true });
                    formElement.dispatchEvent(submitEvent);
                  }
                }}
              >
                <Save className="h-4 w-4 mr-2" />
                {t("matrimonial.saveProfile", "Save Profile")}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}