import { apiRequest } from "./queryClient";
import {
  API_ASSETS,
  API_ASSET_BY_ID,
  API_ASSET_COMMENTS,
  API_ANALYTICS_STATS,
  API_ANALYTICS_TRENDS,
  API_ANALYTICS_REVIEW_PERFORMANCE,
  API_ANALYTICS_TYPE_DISTRIBUTION,
  API_ANALYTICS_TEAM_PERFORMANCE,
  API_ANALYTICS_VERSIONING,
  API_ANALYTICS_COMMENTS,
  API_USERS,
  API_FOLDERS,
  API_ANALYTICS_WORKFLOW,
  API_SUBSCRIPTION_CURRENT,
  API_SUBSCRIPTION_USAGE,
  API_SUBSCRIPTION_PLANS,
  API_SUBSCRIPTION_CHECK_LIMIT,
  API_SUBSCRIPTION_VALIDATE_COUPON,
  API_SUBSCRIPTION_APPLY_COUPON,
} from "@/globals/constants/endpoints";

export const api = {
  // Assets
  getAssets: async (filters: Record<string, any>, folderId?: string | null) => {
    const queryParams = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      // Don't send undefined, null, or empty string values for general filters
      if (value !== undefined && value !== null && value !== '') {
        if (Array.isArray(value)) {
          if (value.length > 0) queryParams.append(key, value.join(','));
        } else {
          queryParams.append(key, value);
        }
      }
    });

    // Handle folderId separately
    if (folderId !== undefined && folderId !== null) {
      queryParams.append('folderId', folderId);
    }

    const response = await apiRequest('GET', `/assets?${queryParams.toString()}`);
    return response.json();
  },

  getAsset: (id: string) =>
    apiRequest("GET", API_ASSET_BY_ID(id)).then(res => res.json()),

  updateAsset: (id: string, data: any) =>
    apiRequest("PATCH", API_ASSET_BY_ID(id), data),

  updateAssetVersion: (id: string, data: any) =>
    apiRequest("PATCH", `/assets/versions/${id}`, data),

  deleteAsset: (id: string) =>
    apiRequest("DELETE", API_ASSET_BY_ID(id)),

  // Folders
  getFolders: async (parentId?: string | null, getAll: boolean = false) => {
    const queryParams = new URLSearchParams();
    if (parentId !== undefined) {
      queryParams.append('parentId', parentId === null ? 'null' : parentId); // Explicitly pass 'null' string for root
    }
    if (getAll) {
      queryParams.append('getAll', 'true');
    }
    const response = await apiRequest('GET', `${API_FOLDERS}?${queryParams.toString()}`);
    return response.json();
  },

  createFolder: (name: string, parentId?: string | null) =>
    apiRequest("POST", API_FOLDERS, { name, parentId }).then(res => res.json()),

  updateFolder: (id: string, data: { name?: string; parentId?: string | null }) =>
    apiRequest("PATCH", `${API_FOLDERS}/${id}`, data).then(res => res.json()),

  deleteFolder: (id: string) =>
    apiRequest("DELETE", `${API_FOLDERS}/${id}`),

  getFolderAncestry: (id: string) =>
    apiRequest("GET", `${API_FOLDERS}/${id}/ancestry`).then(res => res.json()),

  // Comments
  getComments: (assetId: string) =>
    apiRequest("GET", API_ASSET_COMMENTS(assetId)).then(res => res.json()),

  addComment: (assetId: string, content: string) =>
    apiRequest("POST", API_ASSET_COMMENTS(assetId), { content }),

  // Analytics
  getStats: () =>
    apiRequest("GET", API_ANALYTICS_STATS).then(res => res.json()),

  getTrends: () =>
    apiRequest("GET", API_ANALYTICS_TRENDS).then(res => res.json()),

  getReviewPerformance: () =>
    apiRequest("GET", API_ANALYTICS_REVIEW_PERFORMANCE).then(res => res.json()),

  getTypeDistribution: () =>
    apiRequest("GET", API_ANALYTICS_TYPE_DISTRIBUTION).then(res => res.json()),

  getTeamPerformance: () =>
    apiRequest("GET", API_ANALYTICS_TEAM_PERFORMANCE).then(res => res.json()),

  getVersioningStats: () =>
    apiRequest("GET", API_ANALYTICS_VERSIONING).then(res => res.json()),

  getCommentStats: () =>
    apiRequest("GET", API_ANALYTICS_COMMENTS).then(res => res.json()),

  getWorkflowAnalytics: () =>
    apiRequest("GET", API_ANALYTICS_WORKFLOW).then(res => res.json()),

  // Users
  getUsers: () =>
    apiRequest("GET", API_USERS).then(res => res.json()),

  updateUserName: (userId: string, name: string) =>
    apiRequest("PATCH", `/users/${userId}`, { name }).then(res => res.json()),

  updateUserAvatar: (userId: string, formData: FormData) =>
    apiRequest("POST", `/users/${userId}/avatar`, formData).then(res => res.json()),

  changePassword: (userId: string, data: { currentPassword: string, newPassword: string }) =>
    apiRequest("PATCH", `/users/${userId}/password`, data).then(res => res.json()),

  // Share
  createShareLink: (assetVersionId: string, data: { password?: string; expiresAt?: string; downloadable?: boolean; enableCommenting?: boolean; enableReview?: boolean }) =>
    apiRequest("POST", `/share/asset-versions/${assetVersionId}`, data).then(res => res.json()),

  getTeamShareLinks: () =>
    apiRequest("GET", "/share/team").then(res => res.json()),

  deleteShareLink: (id: string) =>
    apiRequest("DELETE", `/share/${id}`),

  updateShareLink: (id: string, updates: any) =>
    apiRequest("PATCH", `/share/${id}`, updates),

  getPublicShareInfo: (token: string) =>
    apiRequest("GET", `/public/${token}`).then(res => res.json()), // Note: This might need to handle 401/404 without throwing? apiRequest handles it?

  verifySharePassword: (token: string, password?: string) =>
    apiRequest("POST", `/public/${token}/verify`, { password }).then(res => res.json()),

  addGuestComment: (token: string, comment: { guestName: string; content: string; parentId?: string; xCoord?: number; yCoord?: number; videoTimestamp?: string }) =>
    apiRequest("POST", `/public/${token}/comments`, comment).then(res => res.json()),

  getCommentsByToken: (token: string) =>
    apiRequest("GET", `/public/${token}/comments`).then(res => res.json()),

  updateAssetStatus: (token: string, status: string) =>
    apiRequest("POST", `/public/${token}/status`, { status }).then(res => res.json()),

  // Subscriptions
  getCurrentSubscription: () =>
    apiRequest("GET", API_SUBSCRIPTION_CURRENT).then(res => res.json()),

  getUsage: () =>
    apiRequest("GET", API_SUBSCRIPTION_USAGE).then(res => res.json()),

  getPlans: () =>
    apiRequest("GET", API_SUBSCRIPTION_PLANS).then(res => res.json()),

  checkLimit: (metric: string) =>
    apiRequest("GET", API_SUBSCRIPTION_CHECK_LIMIT(metric)).then(res => res.json()),

  validateCoupon: (code: string, planId?: string) =>
    apiRequest("POST", API_SUBSCRIPTION_VALIDATE_COUPON, { code, planId }).then(res => res.json()),

  applyCoupon: (code: string, subscriptionId: string) =>
    apiRequest("POST", API_SUBSCRIPTION_APPLY_COUPON, { code, subscriptionId }).then(res => res.json()),

  // Notifications
  getNotifications: () =>
    apiRequest("GET", "/notifications").then(res => res.json()),

  getUnreadCount: () =>
    apiRequest("GET", "/notifications/unread-count").then(res => res.json()),

  markNotificationAsRead: (id: string) =>
    apiRequest("PATCH", `/notifications/${id}/read`).then(res => res.json()),

  markAllNotificationsAsRead: () =>
    apiRequest("PATCH", "/notifications/read-all").then(res => res.json()),

  deleteNotification: (id: string) =>
    apiRequest("DELETE", `/notifications/${id}`).then(res => res.json()),
};