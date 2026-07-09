import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { analytics, logEvent } from '@/lib/firebase';

export function useFirebaseTracking() {
  const [location] = useLocation();

  useEffect(() => {
    const track = async () => {
      const { hasAnalyticsConsent } = await import('../lib/cookie-consent');
      if (!hasAnalyticsConsent()) return;

      const { analytics, logEvent } = await import('../lib/firebase');
      const isProduction = import.meta.env.PROD;
      const isDevAnalyticsEnabled = import.meta.env.VITE_ENABLE_ANALYTICS_DEV === 'true';

      if (analytics && import.meta.env.VITE_FIREBASE_MEASUREMENT_ID && (isProduction || isDevAnalyticsEnabled)) {
        logEvent(analytics, 'page_view', {
          page_location: window.location.href,
          page_path: location
        });
      }
    };
    track();
  }, [location]);
}
