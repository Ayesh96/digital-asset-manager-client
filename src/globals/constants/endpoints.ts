// API Endpoints
export const API_ASSETS = "/assets";
export const API_ASSET_BY_ID = (id: string) => `/assets/${id}`;
export const API_ASSET_COMMENTS = (assetId: string) => `/assets/${assetId}/comments`;
export const API_ANALYTICS_STATS = "/analytics/stats";
export const API_ANALYTICS_TRENDS = "/analytics/trends";
export const API_ANALYTICS_REVIEW_PERFORMANCE = "/analytics/review-performance";
export const API_ANALYTICS_TYPE_DISTRIBUTION = "/analytics/type-distribution";
export const API_ANALYTICS_TEAM_PERFORMANCE = "/analytics/team-performance";
export const API_ANALYTICS_VERSIONING = "/analytics/versioning";
export const API_ANALYTICS_COMMENTS = "/analytics/comments";
export const API_ANALYTICS_WORKFLOW = "/analytics/workflow";
export const API_USERS = "/users";
export const API_FOLDERS = "/folders";
export const API_ASSET_VERSIONS_BY_ID = (id: string) => `/asset-versions/${id}`;
export const API_ASSET_VERSION_COMMENTS = (assetVersionId: string) => `/asset-versions/${assetVersionId}/comments`;
export const API_ASSET_VERSIONS_UPLOAD = (assetId: string) => `/assets/${assetId}/versions`;
export const API_ASSET_UPLOAD = "/assets";
export const API_USER = "/auth/user";
export const API_LOGIN = "/auth/login";
export const API_FIREBASE_LOGIN = "/auth/firebase-login";
export const API_REGISTER = "/auth/register";
export const API_LOGOUT = "/auth/logout";
export const API_TEAM_MEMBERS = "/teams/members";
export const API_TEAM_INVITATIONS = "/teams/invitations";
export const API_PENDING_INVITATIONS = (teamId: string) => `/teams/invitations?teamId=${teamId}`;
export const API_RESEND_INVITATION = (invitationId: string) => `/teams/invitations/${invitationId}/resend`;
export const API_REMOVE_TEAM_MEMBER = (userId: string) => `/teams/members/${userId}`;
export const API_SET_PASSWORD = "/auth/set-password";
export const API_VERIFY_EMAIL = "/auth/verify-email";

// Subscription Endpoints
export const API_SUBSCRIPTION_CURRENT = "/subscriptions/current";
export const API_SUBSCRIPTION_USAGE = "/subscriptions/usage";
export const API_SUBSCRIPTION_PLANS = "/subscriptions/plans";
export const API_SUBSCRIPTION_CHECK_LIMIT = (metric: string) => `/subscriptions/usage/check/${metric}`;
export const API_SUBSCRIPTION_VALIDATE_COUPON = "/subscriptions/coupons/validate";
export const API_SUBSCRIPTION_APPLY_COUPON = "/subscriptions/coupons/apply";
