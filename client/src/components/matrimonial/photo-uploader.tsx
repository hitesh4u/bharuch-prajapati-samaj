import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Image as ImageIcon, Upload, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { cn } from "@/lib/utils";
import { compressImage } from "@/lib/image-compression";

interface PhotoUploaderProps {
  profileId: number;
  currentPhoto?: string;
  isProfilePhoto?: boolean;
  onPhotoUploaded?: () => void;
}

export default function PhotoUploader({ 
  profileId, 
  currentPhoto, 
  isProfilePhoto = false,
  onPhotoUploaded 
}: PhotoUploaderProps) {
  const [preview, setPreview] = useState<string | null>(currentPhoto || null);
  const { toast } = useToast();

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("photo", file);
      formData.append("isProfilePhoto", isProfilePhoto.toString());
      
      const res = await apiRequest(
        "POST",
        `/api/matrimonial/profiles/${profileId}/photo`,
        formData,
        { rawBody: true }
      );
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to upload photo");
      }
      
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/matrimonial/profiles/admin/all"] });
      toast({
        title: "Success",
        description: "Photo uploaded successfully",
      });
      onPhotoUploaded?.();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const original = acceptedFiles[0];
    if (!original) return;

    const file = await compressImage(original);

    if (file.size > 12 * 1024 * 1024) {
      toast({
        title: "Error",
        description: "File size should not exceed 12MB",
        variant: "destructive",
      });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
    
    uploadMutation.mutate(file);
  }, [uploadMutation, toast]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png']
    },
    maxSize: 12 * 1024 * 1024,
    multiple: false
  });

  const removePhoto = () => {
    setPreview(null);
  };

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={cn(
          "border-2 border-dashed rounded-lg p-6 transition-colors",
          isDragActive ? "border-primary bg-primary/5" : "border-border",
          "hover:border-primary hover:bg-primary/5",
          "cursor-pointer"
        )}
      >
        <input {...getInputProps()} />
        
        {uploadMutation.isPending ? (
          <div className="flex flex-col items-center justify-center space-y-2">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Uploading photo...</p>
          </div>
        ) : preview ? (
          <div className="relative">
            <img
              src={preview}
              alt="Preview"
              className="max-h-48 rounded-lg mx-auto"
            />
            <Button
              variant="destructive"
              size="icon"
              className="absolute -top-2 -right-2"
              onClick={(e) => {
                e.stopPropagation();
                removePhoto();
              }}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center space-y-2">
            <div className="rounded-full bg-primary/10 p-3">
              <ImageIcon className="h-6 w-6 text-primary" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium">
                {isDragActive ? "Drop the photo here" : "Drag and drop photo here"}
              </p>
              <p className="text-xs text-muted-foreground">
                or click to select (max 5MB)
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
