import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Camera, Check } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { MatrimonialProfile } from "@shared/schema";

interface SetProfilePictureProps {
  profile: MatrimonialProfile;
}

export default function SetProfilePicture({ profile }: SetProfilePictureProps) {
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();

  const setProfilePictureMutation = useMutation({
    mutationFn: async (photoUrl: string) => {
      const response = await apiRequest("POST", `/api/matrimonial/profiles/${profile.id}/set-profile-picture`, {
        photoUrl
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Profile picture updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/matrimonial/profiles/admin/all"] });
      setIsOpen(false);
      setSelectedPhoto(null);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update profile picture",
        variant: "destructive",
      });
    },
  });

  const removeProfilePictureMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("DELETE", `/api/matrimonial/profiles/${profile.id}/profile-picture`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Profile picture removed successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/matrimonial/profiles/admin/all"] });
      setIsOpen(false);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to remove profile picture",
        variant: "destructive",
      });
    },
  });

  const availablePhotos = profile.photos || [];
  const hasProfilePhoto = Boolean(profile.profilePhoto);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-8 px-3 border-gray-200"
        >
          <Camera className="h-3 w-3 mr-1" />
          Photo
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Set Profile Picture</DialogTitle>
          <DialogDescription>
            Choose a photo from {profile.name}'s gallery to set as profile picture
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Current Profile Picture */}
          {hasProfilePhoto && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Current Profile Picture</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {profile.profilePhoto ? (
                      <img
                        src={profile.profilePhoto}
                        alt="Current profile"
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-gray-200 flex items-center justify-center">
                        <span className="text-xs text-gray-500">No Photo</span>
                      </div>
                    )}
                    <Badge variant="secondary">Active</Badge>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removeProfilePictureMutation.mutate()}
                    disabled={removeProfilePictureMutation.isPending}
                  >
                    Remove
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Available Photos */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Available Photos ({availablePhotos.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {availablePhotos.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No photos available in gallery
                </p>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  {availablePhotos.map((photo, index) => (
                    <div
                      key={index}
                      className={`relative cursor-pointer rounded-lg overflow-hidden border-2 transition-all ${
                        selectedPhoto === photo
                          ? "border-primary ring-2 ring-primary/20"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                      onClick={() => setSelectedPhoto(photo)}
                    >
                      <img
                        src={photo}
                        alt={`Gallery photo ${index + 1}`}
                        className="w-full h-24 object-cover"
                      />
                      {selectedPhoto === photo && (
                        <div className="absolute inset-0 bg-primary/10 flex items-center justify-center">
                          <Check className="h-6 w-6 text-primary" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setIsOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (selectedPhoto) {
                  setProfilePictureMutation.mutate(selectedPhoto);
                }
              }}
              disabled={!selectedPhoto || setProfilePictureMutation.isPending}
            >
              {setProfilePictureMutation.isPending ? "Setting..." : "Set as Profile Picture"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}