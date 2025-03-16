import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Expand, X, Lock, User } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProfilePhotoGalleryProps {
  photos: string[];
  profilePhoto?: string | null;
  showFullGallery?: boolean;
  gender?: 'M' | 'F';
}

// Default professional headshots based on gender
const DEFAULT_MALE_PHOTOS = [
  "https://images.unsplash.com/photo-1607990281513-2c110a25bd8c?w=500&q=80",
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=500&q=80",
  "https://images.unsplash.com/photo-1600878459138-e1123b37cb30?w=500&q=80"
];

const DEFAULT_FEMALE_PHOTOS = [
  "https://images.unsplash.com/photo-1614644147798-f8c0fc9da7f6?w=500&q=80",
  "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=500&q=80",
  "https://images.unsplash.com/photo-1598550874175-4d0ef436c909?w=500&q=80"
];

export default function ProfilePhotoGallery({
  photos,
  profilePhoto,
  showFullGallery = false,
  gender = 'M'
}: ProfilePhotoGalleryProps) {
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);

  // Use uploaded photos or fallback to defaults based on gender
  const defaultPhotos = gender === 'F' ? DEFAULT_FEMALE_PHOTOS : DEFAULT_MALE_PHOTOS;
  const allPhotos = [profilePhoto, ...photos].filter(Boolean) as string[];
  const displayPhotos = allPhotos.length >= 3 ? allPhotos.slice(0, 3) : defaultPhotos;
  const hasMorePhotos = allPhotos.length > 3;

  const handlePrevious = () => {
    setSelectedPhotoIndex((prev) =>
      prev !== null ? (prev === 0 ? displayPhotos.length - 1 : prev - 1) : null
    );
  };

  const handleNext = () => {
    setSelectedPhotoIndex((prev) =>
      prev !== null ? (prev === displayPhotos.length - 1 ? 0 : prev + 1) : null
    );
  };

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {displayPhotos.map((photo, index) => (
          <div
            key={index}
            className="relative group aspect-[4/5] overflow-hidden rounded-lg bg-muted"
          >
            <img
              src={photo}
              alt={`Photo ${index + 1}`}
              className={cn(
                "w-full h-full object-cover transition-transform group-hover:scale-105",
                index === 0 && allPhotos.length > 0 && "ring-2 ring-primary ring-offset-2",
                !showFullGallery && index > 0 && allPhotos.length > 0 && "blur-[12px]"
              )}
            />
            {index === 0 && allPhotos.length > 0 && (
              <div className="absolute top-2 left-2 bg-primary/80 text-primary-foreground text-xs px-2 py-1 rounded-full">
                Profile Photo
              </div>
            )}
            {!showFullGallery && index > 0 && allPhotos.length > 0 && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                <div className="text-center space-y-2">
                  <Lock className="h-6 w-6 text-white/80" />
                  <p className="text-white text-sm px-3 py-1 bg-black/50 rounded">
                    Contact Admin
                  </p>
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={() => setSelectedPhotoIndex(index)}
              className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Expand className="h-4 w-4" />
            </button>
          </div>
        ))}

        {hasMorePhotos && !showFullGallery && (
          <div className="relative aspect-[4/5] rounded-lg bg-muted/50 flex items-center justify-center">
            <div className="text-center space-y-2">
              <Lock className="h-8 w-8 mx-auto text-muted-foreground" />
              <p className="text-sm text-muted-foreground px-4">
                {allPhotos.length - 3} more photos available
              </p>
            </div>
          </div>
        )}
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
              {selectedPhotoIndex !== null && displayPhotos[selectedPhotoIndex] && (
                <img
                  src={displayPhotos[selectedPhotoIndex]}
                  alt={`Photo ${selectedPhotoIndex + 1}`}
                  className={cn(
                    "max-h-[80vh] object-contain",
                    !showFullGallery && selectedPhotoIndex > 0 && allPhotos.length > 0 && "blur-[12px]"
                  )}
                />
              )}
              {!showFullGallery && selectedPhotoIndex !== null && selectedPhotoIndex > 0 && allPhotos.length > 0 && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center space-y-4 bg-black/60 p-6 rounded-lg">
                    <Lock className="h-12 w-12 mx-auto text-white" />
                    <p className="text-white text-lg">Contact admin to view full photos</p>
                  </div>
                </div>
              )}
            </div>

            {displayPhotos.length > 1 && (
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
              {displayPhotos.map((_, index) => (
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