export enum WorkflowStatus {
  Draft = 'draft',
  PendingReview = 'pending-review',
  Approved = 'approved',
  Rejected = 'rejected',
  Completed = 'completed',
  ChangesRequested = 'changes-requested',
  InRevision = 'in-revision',
  Archived = 'archived',
}

export enum AssetType {
  File = 'file',
  Link = 'link',
}

// Manually defined types for client-side use
export type User = {
  id: string;
  username: string;
  email: string;
  name: string;
  role: string;
  avatar?: string | null;
  needsPasswordReset?: boolean;
  createdAt: string;
};

export type Asset = {
  id: string;
  teamId: string;
  title: string;
  description?: string;
  type?: AssetType;
  workflowStatus: WorkflowStatus;
  uploaderId: string;
  dueDate?: string;
  priority?: string;
  createdAt: string;
  updatedAt: string;
};

export type AssetVersion = {
  id: string;
  assetId: string;
  version: string;
  type: string;
  url?: string;
  urlPreview?: string;
  urlThumbnail?: string;
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
  changes?: string;
  metadata?: Record<string, any>;
  uploaderId: string;
  assigneeId?: string;
  createdAt: string;
  comments?: Comment[];
};

export type Comment = {
  id: string;
  assetVersionId: string;
  userId: string;
  content: string;
  xCoord?: number | null;
  yCoord?: number | null;
  videoTimestamp?: string | null;
  guestName?: string | null;
  shareLinkId?: string | null;
  parentId?: string;
  createdAt: string;
  updatedAt: string;
};

export type Team = {
  id: string;
  name: string;
  ownerId: string;
  brandingConfig?: {
    logoUrl?: string;
    primaryColor?: string;
    allowDownload?: boolean;
  } | null;
  createdAt: string;
  updatedAt: string;
};

export type TeamMember = {
  id: string;
  teamId: string;
  userId: string;
  role: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};

export type Invitation = {
  id: string;
  teamId: string;
  email: string;
  token: string;
  role: string;
  expiresAt: string;
  createdAt: string;
};

export type InvitationWithTeam = Invitation & { team: Team };

// Extended types with relations
export type AssetWithRelations = Asset & {
  assignee?: User | null;
  versions: (AssetVersion & { uploader: User })[] | [];
};

export type CommentWithUser = Comment & {
  user: User;
  replies?: CommentWithUser[];
};

// Insert schemas (client-side doesn't need Drizzle-specific insert schemas,
// but we can define types for what the client sends)
export type InsertUser = Omit<User, 'id' | 'createdAt'> & { hashedPassword?: string };
export type InsertAsset = Omit<Asset, 'id' | 'createdAt' | 'updatedAt'>;
export type InsertAssetVersion = Omit<AssetVersion, 'id' | 'createdAt'>;
export type InsertComment = Omit<Comment, 'id' | 'createdAt' | 'updatedAt'>;
export type InsertTeam = Omit<Team, 'id' | 'createdAt' | 'updatedAt'>;
export type InsertTeamMember = Omit<TeamMember, 'id' | 'createdAt' | 'updatedAt'>;
export type InsertInvitation = Omit<Invitation, 'id' | 'createdAt' | 'token' | 'expiresAt'>;

export type ShareLink = {
  id: string;
  assetVersionId: string;
  teamId: string;
  token: string;
  passwordHash?: string | null;
  expiresAt?: string | null; // serialized date
  viewCount: number;
  downloadable: boolean;
  enableCommenting: boolean;
  enableReview: boolean;
  createdBy: string;
  createdAt: string; // serialized date
};

export type PublicShareInfo = ShareLink & {
  isPasswordProtected: boolean;
  teamName?: string;
  brandingConfig?: Team['brandingConfig'];
  assetVersion?: AssetVersion & { asset: Asset }; // Updated
};

export type GuestComment = {
  id: string;
  assetVersionId: string;
  guestName: string;
  content: string;
  shareLinkId: string;
  parentId: string | null;  // Added for reply structure
  createdAt: string;
  updatedAt: string;
};

export type GuestCommentRequest = {
  guestName: string;
  content: string;
  parentId?: string;
};

export type GuestStatusUpdateRequest = {
  status: WorkflowStatus;
};

export type Folder = {
  id: string;
  name: string;
  teamId: string;
  parentId?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Subscription = {
  id: string;
  teamId: string;
  planId: string;
  status: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  trialEnd?: string | null;
};

export type PlanFeatures = {
  passwordProtectedShares: boolean;
  shareLinkExpiry: boolean;
  advancedMetadata: boolean;
  analyticsExport: boolean;
  apiAccess: boolean;
  apiRateLimit: number;
  bulkOperations: boolean;
  bulkUploadLimit: number;
  advancedPermissions: boolean;
  auditLogs: boolean;
  dataExport: boolean;
  supportLevel: 'email' | 'priority' | 'dedicated';
  supportResponseTime: string;
};

export type SubscriptionPlan = {
  id: string;
  name: string;
  description: string | null;
  monthlyPrice: number;
  annualPrice: number | null;
  currency: string;
  maxAssets: number;
  maxStorageBytes: number;
  maxTeamMembers: number;
  maxShareLinks: number;
  maxFolders: number;
  features: PlanFeatures;
};

export type UsageMetrics = {
  assetsCount: number;
  storageUsedBytes: number;
  teamMembersCount: number;
  shareLinksCount: number;
  foldersCount: number;
  publicLinkViewsMonth: number;
};

export type Notification = {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  link?: string | null;
  createdAt: string;
};

export type InsertNotification = Omit<Notification, 'id' | 'createdAt'>;