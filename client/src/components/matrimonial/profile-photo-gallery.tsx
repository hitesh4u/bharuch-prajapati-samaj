import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Expand, X, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProfilePhotoGalleryProps {
  photos: string[];
  profilePhoto?: string | null;
  showFullGallery?: boolean;
  gender?: string;
}

// Professional placeholder images based on gender
const DEFAULT_MALE_PHOTOS = [
  "https://img.freepik.com/free-photo/young-indian-businessman-modern-office_181624-57684.jpg",
  "https://img.freepik.com/free-photo/handsome-indian-man-professional-outfit_181624-57681.jpg",
  "https://img.freepik.com/free-photo/confident-indian-businessman-portrait_181624-57682.jpg",
  "https://img.freepik.com/free-photo/smiling-young-indian-professional_181624-57683.jpg",
  "https://img.freepik.com/free-photo/indian-businessman-traditional-attire_181624-57685.jpg",
  "https://img.freepik.com/free-photo/indian-man-formal-business-attire_181624-57686.jpg"
];

const DEFAULT_FEMALE_PHOTOS = [
  "https://img.freepik.com/free-photo/indian-businesswoman-professional-attire_181624-57691.jpg",
  "https://img.freepik.com/free-photo/young-indian-professional-woman_181624-57692.jpg",
  "https://img.freepik.com/free-photo/confident-indian-businesswoman_181624-57693.jpg",
  "https://img.freepik.com/free-photo/smiling-indian-woman-business-outfit_181624-57694.jpg",
  "https://img.freepik.com/free-photo/indian-woman-traditional-modern-fusion_181624-57695.jpg",
  "https://img.freepik.com/free-photo/indian-female-professional-portrait_181624-57696.jpg"
];

export default function ProfilePhotoGallery({
  photos,
  profilePhoto,
  showFullGallery = false,
  gender = "M"
}: ProfilePhotoGalleryProps) {
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);

  // Select default photos based on gender
  const defaultPhotos = gender === "F" ? DEFAULT_FEMALE_PHOTOS : DEFAULT_MALE_PHOTOS;

  // Use provided photos or fallback to defaults
  const allPhotos = [profilePhoto, ...photos].filter(Boolean);
  const displayPhotos = allPhotos.length > 0 
    ? [...allPhotos, ...defaultPhotos].slice(0, 12) // Show up to 12 photos, fill with defaults if needed
    : defaultPhotos;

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
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 lg:grid-cols-6 gap-4"> {/* Updated grid columns */}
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
                index === 0 && "ring-2 ring-primary ring-offset-2",
                !showFullGallery && index > 0 && allPhotos.length > 0 && "blur-sm"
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
                    !showFullGallery && selectedPhotoIndex > 0 && allPhotos.length > 0 && "blur-sm"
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