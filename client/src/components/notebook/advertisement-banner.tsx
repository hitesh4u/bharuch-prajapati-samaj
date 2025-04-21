import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface Advertisement {
  id: number;
  imageUrl: string;
  alt: string;
}

const advertisements: Advertisement[] = [
  {
    id: 1,
    imageUrl: "/images/ads/ad-banner-1.jpg",
    alt: "Prajapati Samaj Business Advertisements"
  },
  {
    id: 2,
    imageUrl: "/images/ads/ad-banner-2.jpg",
    alt: "Prajapati Samaj Business Directory"
  }
];

export default function AdvertisementBanner() {
  const [currentSlide, setCurrentSlide] = useState(0);

  // Auto slide every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % advertisements.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  const goToPrevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + advertisements.length) % advertisements.length);
  };

  const goToNextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % advertisements.length);
  };

  return (
    <div className="relative w-full mb-8 overflow-hidden rounded-lg shadow-md">
      <div className="relative h-[250px] sm:h-[300px] md:h-[350px] overflow-hidden">
        {advertisements.map((ad, index) => (
          <div
            key={ad.id}
            className={cn(
              "absolute top-0 left-0 w-full h-full transition-opacity duration-500",
              index === currentSlide ? "opacity-100" : "opacity-0 pointer-events-none"
            )}
          >
            <img
              src={ad.imageUrl}
              alt={ad.alt}
              className="object-contain w-full h-full"
            />
          </div>
        ))}
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={goToPrevSlide}
        className="absolute top-1/2 left-2 -translate-y-1/2 bg-black/20 hover:bg-black/40 text-white p-2 rounded-full"
        aria-label="Previous advertisement"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>
      
      <button
        onClick={goToNextSlide}
        className="absolute top-1/2 right-2 -translate-y-1/2 bg-black/20 hover:bg-black/40 text-white p-2 rounded-full"
        aria-label="Next advertisement"
      >
        <ChevronRight className="h-6 w-6" />
      </button>

      {/* Dots Indicator */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
        {advertisements.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={cn(
              "w-3 h-3 rounded-full transition-colors",
              index === currentSlide ? "bg-primary" : "bg-gray-300"
            )}
            aria-label={`Go to advertisement ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}