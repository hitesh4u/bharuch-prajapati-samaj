import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProfilePhotoGalleryProps {
  photos: string[];
  profilePhoto?: string | null;
}

export default function ProfilePhotoGallery({ photos, profilePhoto }: ProfilePhotoGalleryProps) {
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);
  const allPhotos = [profilePhoto, ...(photos || [])].filter(Boolean) as string[];

  const handlePrevious = () => {
    setSelectedPhotoIndex((prev) => 
      prev !== null ? (prev === 0 ? allPhotos.length - 1 : prev - 1) : null
    );
  };

  const handleNext = () => {
    setSelectedPhotoIndex((prev) => 
      prev !== null ? (prev === allPhotos.length - 1 ? 0 : prev + 1) : null
    );
  };

  if (!allPhotos.length) {
    return null;
  }

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        {allPhotos.map((photo, index) => (
          <div 
            key={index}
            className="relative group aspect-square overflow-hidden rounded-lg bg-muted"
          >
            <img
              src={photo}
              alt={`Profile photo ${index + 1}`}
              className="object-cover w-full h-full transition-transform group-hover:scale-105"
            />
            <Button
              variant="secondary"
              size="icon"
              className="absolute hidden group-hover:flex right-2 top-2 bg-black/50 hover:bg-black/70"
              onClick={() => setSelectedPhotoIndex(index)}
            >
              <Expand className="h-4 w-4 text-white" />
            </Button>
          </div>
        ))}
      </div>

      <Dialog open={selectedPhotoIndex !== null} onOpenChange={() => setSelectedPhotoIndex(null)}>
        <DialogContent className="max-w-4xl p-0 overflow-hidden bg-black/95">
          <div className="relative">
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-2 top-2 z-50 text-white hover:bg-white/20"
              onClick={() => setSelectedPhotoIndex(null)}
            >
              <X className="h-4 w-4" />
            </Button>
            
            <div className="flex items-center justify-center min-h-[300px] md:min-h-[500px]">
              {allPhotos[selectedPhotoIndex!] && (
                <img
                  src={allPhotos[selectedPhotoIndex!]}
                  alt={`Profile photo ${selectedPhotoIndex! + 1}`}
                  className="max-h-[80vh] object-contain"
                />
              )}
            </div>

            {allPhotos.length > 1 && (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute left-2 top-1/2 -translate-y-1/2 text-white hover:bg-white/20"
                  onClick={handlePrevious}
                >
                  <ChevronLeft className="h-8 w-8" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-white hover:bg-white/20"
                  onClick={handleNext}
                >
                  <ChevronRight className="h-8 w-8" />
                </Button>
              </>
            )}

            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
              {allPhotos.map((_, index) => (
                <button
                  key={index}
                  className={cn(
                    "w-2 h-2 rounded-full transition-colors",
                    selectedPhotoIndex === index ? "bg-white" : "bg-white/50"
                  )}
                  onClick={() => setSelectedPhotoIndex(index)}
                />
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
