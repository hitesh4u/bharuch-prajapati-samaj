import { useCallback } from 'react';
import { useLocation } from 'wouter';

interface AnalyticsEvent {
  category: string;
  action: string;
  label?: string;
  value?: number;
}

interface PageViewParams {
  pageTitle?: string;
  pagePath?: string;
}

export function useAnalytics() {
  const [location] = useLocation();

  /**
   * Track a page view in Google Analytics
   */
  const trackPageView = useCallback(({ pageTitle, pagePath }: PageViewParams = {}) => {
    if (!window.gtag) {
      console.warn('Google Analytics is not initialized');
      return;
    }

    // Use provided values or defaults
    const path = pagePath || location;
    const title = pageTitle || document.title;

    window.gtag('event', 'page_view', {
      page_title: title,
      page_path: path,
      send_to: window.GA_MEASUREMENT_ID
    });

    console.log(`📊 Page view tracked: ${title} (${path})`);
  }, [location]);

  /**
   * Track a custom event in Google Analytics
   */
  const trackEvent = useCallback((event: AnalyticsEvent) => {
    if (!window.gtag) {
      console.warn('Google Analytics is not initialized');
      return;
    }

    window.gtag('event', event.action, {
      event_category: event.category,
      event_label: event.label,
      value: event.value,
      send_to: window.GA_MEASUREMENT_ID
    });

    console.log(`📊 Event tracked: ${event.category} / ${event.action} / ${event.label || 'no label'} ${event.value !== undefined ? `/ value: ${event.value}` : ''}`);
  }, []);

  return {
    trackPageView,
    trackEvent
  };
}

// Extend window interface to include measurement ID
declare global {
  interface Window {
    GA_MEASUREMENT_ID?: string;
    gtag: (
      command: string,
      targetId: string,
      params?: {
        [key: string]: any;
      }
    ) => void;
  }
}

export default useAnalytics;