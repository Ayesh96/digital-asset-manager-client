import { analytics, logEvent } from '@/lib/firebase';
import { useCallback } from 'react';

/**
 * Hook for logging in-depth custom events to Firebase Analytics
 */
export function useAnalytics() {
  const isProd = import.meta.env.PROD;
  const isDevEnabled = import.meta.env.VITE_ENABLE_ANALYTICS_DEV === 'true';
  const shouldLog = analytics && (isProd || isDevEnabled);

  const trackEvent = useCallback((eventName: string, params?: Record<string, any>) => {
    if (shouldLog) {
      logEvent(analytics, eventName, params);
      
      // Also log to console in dev if enabled
      if (!isProd && isDevEnabled) {
        console.log(`[Analytics] Event: ${eventName}`, params);
      }
    }
  }, [shouldLog, isProd, isDevEnabled]);

  return {
    trackUpload: (fileType: string, fileSize: number) => 
      trackEvent('asset_upload', { file_type: fileType, file_size: fileSize }),
    
    trackAssetView: (assetId: string, assetType: string) => 
      trackEvent('asset_view', { asset_id: assetId, asset_type: assetType }),
    
    trackComment: (assetId: string) => 
      trackEvent('comment_add', { asset_id: assetId }),
    
    trackShare: (assetId: string, platform?: string) => 
      trackEvent('share_link_created', { asset_id: assetId, platform }),
    
    trackFolderCreate: (name: string) => 
      trackEvent('folder_created', { folder_name: name }),

    trackWorkflowStatusChange: (assetId: string, oldStatus: string, newStatus: string) =>
      trackEvent('workflow_status_change', { asset_id: assetId, old_status: oldStatus, new_status: newStatus }),

    trackAnnotation: (assetId: string, type: 'pin' | 'drawing') =>
      trackEvent('annotation_added', { asset_id: assetId, type }),

    trackVersionCompare: (assetId: string, versionA: string, versionB: string) =>
      trackEvent('version_compare', { asset_id: assetId, v1: versionA, v2: versionB }),

    trackSearch: (query: string, filterCount: number) =>
      trackEvent('search_performed', { query_length: query.length, filters_applied: filterCount }),

    trackSubscriptionView: (plan: string) =>
      trackEvent('billing_view', { current_plan: plan }),

    trackAuth: (method: 'login' | 'signup' | 'logout', status: 'success' | 'failure') =>
      trackEvent('auth_action', { method, status }),

    trackIdentify: (userId: string, userTraits: Record<string, any>) => {
      if (shouldLog) {
         // Firebase specifically has setUserId and setUserProperties
         // But for general logEvent we can also wrap it
         trackEvent('user_identified', { user_id: userId, ...userTraits });
      }
    },

    trackCustom: (name: string, params?: Record<string, any>) => 
      trackEvent(name, params),
  };
}
