import { useEffect } from 'react';

interface GoogleAnalyticsProps {
  measurementId: string;
}

export function GoogleAnalytics({ measurementId }: GoogleAnalyticsProps) {
  useEffect(() => {
    // Store measurement ID globally
    window.GA_MEASUREMENT_ID = measurementId;
    
    // Don't load GA in development mode
    if (import.meta.env.DEV) {
      console.log(`📊 Google Analytics: Would load measurement ID ${measurementId} in production mode`);
      
      // Add a mock gtag function to prevent errors in development
      window.dataLayer = window.dataLayer || [];
      window.gtag = function(command, action, params) {
        console.log(`📊 Analytics (DEV):`, { command, action, params });
      };
      
      return;
    }

    // Check if GA script is already loaded
    if (document.getElementById('ga-script')) {
      return;
    }

    // Create and add the script to the page
    const script = document.createElement('script');
    script.id = 'ga-script';
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.appendChild(script);

    // Initialize gtag
    window.dataLayer = window.dataLayer || [];
    
    // We need to define it this way to avoid TypeScript errors
    window.gtag = function() {
      // @ts-ignore - This is intentional to match Google's implementation
      window.dataLayer.push(arguments);
    };
    
    // Initialize Google Analytics with current date
    window.gtag('js', new Date().toISOString());
    window.gtag('config', measurementId, {
      send_page_view: true,
      anonymize_ip: true,
    });

    // Cleanup
    return () => {
      const script = document.getElementById('ga-script');
      if (script) {
        document.head.removeChild(script);
      }
    };
  }, [measurementId]);

  return null;
}

export default GoogleAnalytics;