import { useEffect } from 'react';
import { clarity } from 'react-microsoft-clarity';

export function useClarityTracking() {
  useEffect(() => {
    const init = async () => {
      const { hasAnalyticsConsent } = await import('../lib/cookie-consent');
      if (!hasAnalyticsConsent()) return;

      const clarityId = import.meta.env.VITE_CLARITY_PROJECT_ID;
      
      // Check for production or explicit dev flag
      const isProduction = import.meta.env.PROD;
      const isDevAnalyticsEnabled = import.meta.env.VITE_ENABLE_ANALYTICS_DEV === 'true';

      if (clarityId && (isProduction || isDevAnalyticsEnabled)) {
        if (!clarity.hasStarted()) {
          clarity.init(clarityId);
        }
      } else {
         if (!isProduction && clarityId) {
              console.log("Analytics (Clarity): Skipped in Development");
         }
      }
    };
    init();
  }, []);
}
