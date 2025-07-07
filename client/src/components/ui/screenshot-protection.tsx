import React, { useEffect } from 'react';
import { useToast } from "@/hooks/use-toast";

interface ScreenshotProtectionProps {
  enabled?: boolean;
}

export default function ScreenshotProtection({ enabled = true }: ScreenshotProtectionProps) {
  const { toast } = useToast();

  useEffect(() => {
    if (!enabled) return;

    // Disable right-click globally
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      toast({
        title: "Right-click Disabled",
        description: "This action is disabled to protect user privacy.",
        variant: "destructive",
        duration: 2000,
      });
    };

    // Disable text selection globally
    const disableSelection = () => {
      document.body.style.userSelect = 'none';
      document.body.style.webkitUserSelect = 'none';
      document.body.style.msUserSelect = 'none';
    };

    // Detect screenshot attempts
    const handleKeyDown = (e: KeyboardEvent) => {
      // Print Screen key
      if (e.key === 'PrintScreen') {
        e.preventDefault();
        navigator.clipboard.writeText('').catch(() => {});
        toast({
          title: "Screenshot Detected",
          description: "Screenshots are monitored and logged for security purposes.",
          variant: "destructive",
          duration: 3000,
        });
      }

      // Common screenshot shortcuts
      if (
        (e.ctrlKey && e.shiftKey && e.key === 'S') || // Chrome screenshot
        (e.metaKey && e.shiftKey && e.key === '3') || // Mac screenshot
        (e.metaKey && e.shiftKey && e.key === '4') || // Mac partial screenshot
        (e.ctrlKey && e.key === 'PrintScreen') ||     // Windows screenshot
        (e.altKey && e.key === 'PrintScreen')         // Alt + Print Screen
      ) {
        e.preventDefault();
        toast({
          title: "Screenshot Blocked",
          description: "This action has been disabled for privacy protection.",
          variant: "destructive",
          duration: 3000,
        });
      }

      // Disable F12 (Developer Tools)
      if (e.key === 'F12') {
        e.preventDefault();
        toast({
          title: "Developer Tools Disabled",
          description: "Developer tools are disabled on this page.",
          variant: "destructive",
          duration: 2000,
        });
      }

      // Disable Ctrl+Shift+I (Developer Tools)
      if (e.ctrlKey && e.shiftKey && e.key === 'I') {
        e.preventDefault();
        toast({
          title: "Developer Tools Disabled",
          description: "Developer tools are disabled on this page.",
          variant: "destructive",
          duration: 2000,
        });
      }

      // Disable Ctrl+U (View Source)
      if (e.ctrlKey && e.key === 'u') {
        e.preventDefault();
        toast({
          title: "View Source Disabled",
          description: "Page source viewing is disabled.",
          variant: "destructive",
          duration: 2000,
        });
      }

      // Disable Ctrl+S (Save Page)
      if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        toast({
          title: "Save Page Disabled",
          description: "Page saving is disabled for privacy protection.",
          variant: "destructive",
          duration: 2000,
        });
      }
    };

    // Detect when user switches tabs/windows (potential screenshot)
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // User switched away - potential screenshot attempt
        setTimeout(() => {
          if (!document.hidden) {
            toast({
              title: "Privacy Notice",
              description: "Welcome back! Remember that screenshots are monitored.",
              duration: 2000,
            });
          }
        }, 1000);
      }
    };

    // Mobile-specific touch events
    const handleTouchStart = () => {
      const touchStartTime = Date.now();
      
      const handleTouchEnd = () => {
        const touchDuration = Date.now() - touchStartTime;
        // Long press might indicate screenshot attempt
        if (touchDuration > 800) {
          toast({
            title: "Long Press Detected",
            description: "Screenshots are monitored for security purposes.",
            variant: "destructive",
            duration: 2000,
          });
        }
        document.removeEventListener('touchend', handleTouchEnd);
      };
      
      document.addEventListener('touchend', handleTouchEnd);
    };

    // Apply protection
    disableSelection();
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('touchstart', handleTouchStart);

    // Show initial warning
    const showInitialWarning = () => {
      toast({
        title: "Privacy Protection Active",
        description: "This page is protected. Screenshots and downloads are monitored.",
        duration: 5000,
      });
    };

    // Show warning after a short delay
    const warningTimeout = setTimeout(showInitialWarning, 2000);

    // Cleanup
    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('touchstart', handleTouchStart);
      document.body.style.userSelect = '';
      document.body.style.webkitUserSelect = '';
      document.body.style.msUserSelect = '';
      clearTimeout(warningTimeout);
    };
  }, [enabled, toast]);

  return null; // This component doesn't render anything
}