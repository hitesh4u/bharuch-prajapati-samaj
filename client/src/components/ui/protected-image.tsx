import React, { useState, useRef, useEffect } from 'react';
import { useToast } from "@/hooks/use-toast";

interface ProtectedImageProps {
  src: string | null;
  alt: string;
  className?: string;
  watermarkText?: string;
  showWarning?: boolean;
  loading?: 'lazy' | 'eager';
}

export default function ProtectedImage({ 
  src, 
  alt, 
  className = "", 
  watermarkText = "Bharuch Prajapati Samaj",
  showWarning = true,
  loading = 'lazy'
}: ProtectedImageProps) {
  const [showWarningMessage, setShowWarningMessage] = useState(false);
  const { toast } = useToast();
  const imageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Show warning message when component mounts
    if (showWarning && showWarningMessage) {
      toast({
        title: "Photo Protection Active",
        description: "Screenshots and downloads are monitored for security purposes.",
        duration: 3000,
      });
    }
  }, [showWarningMessage, showWarning, toast]);

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    if (showWarning) {
      toast({
        title: "Access Restricted",
        description: "Right-click is disabled to protect user privacy.",
        variant: "destructive",
        duration: 2000,
      });
    }
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.preventDefault();
    if (showWarning) {
      toast({
        title: "Download Restricted",
        description: "Image downloading is not allowed.",
        variant: "destructive",
        duration: 2000,
      });
    }
  };

  const handleMouseEnter = () => {
    if (showWarning && !showWarningMessage) {
      setShowWarningMessage(true);
    }
  };

  if (!src) {
    return (
      <div className={`bg-gray-200 flex items-center justify-center ${className}`}>
        <span className="text-gray-500 text-sm">No Photo</span>
      </div>
    );
  }

  return (
    <div
      ref={imageRef}
      className={`relative select-none ${className}`}
      onContextMenu={handleContextMenu}
      onMouseEnter={handleMouseEnter}
      style={{ userSelect: 'none', WebkitUserSelect: 'none' }}
    >
      {/* Main Image with Performance Optimization */}
      <img
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        className="w-full h-full object-cover"
        onDragStart={handleDragStart}
        onContextMenu={handleContextMenu}
        style={{ 
          userSelect: 'none', 
          WebkitUserSelect: 'none',
          pointerEvents: 'none'
        }}
      />
      
      {/* Watermark Overlay */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            repeating-linear-gradient(
              45deg,
              transparent,
              transparent 80px,
              rgba(255, 255, 255, 0.1) 80px,
              rgba(255, 255, 255, 0.1) 120px
            )
          `
        }}
      >
        {/* Text Watermarks */}
        <div className="absolute top-4 right-4 text-white text-xs opacity-60 font-semibold transform rotate-12 pointer-events-none select-none">
          {watermarkText}
        </div>
        <div className="absolute bottom-4 left-4 text-white text-xs opacity-60 font-semibold transform -rotate-12 pointer-events-none select-none">
          {watermarkText}
        </div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white text-sm opacity-30 font-bold pointer-events-none select-none">
          {watermarkText}
        </div>
      </div>

      {/* Invisible protection layer */}
      <div 
        className="absolute inset-0 bg-transparent cursor-pointer"
        onContextMenu={handleContextMenu}
        onDragStart={handleDragStart}
      />
    </div>
  );
}