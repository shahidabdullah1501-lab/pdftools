export type DocumentCategory = 'medical' | 'contract' | 'financial' | 'academic' | 'general';

export interface WorkspaceFolder {
  id: string;
  name: string;
  color?: string;
  parentId?: string | null;
  createdAt: number;
}

export interface WorkspaceDocument {
  id: string;
  name: string;
  sizeBytes: number;
  pageCount: number;
  folderId?: string | null;
  tags: string[];
  category: DocumentCategory;
  isStarred: boolean;
  isDeleted: boolean;
  createdAt: number;
  updatedAt: number;
  lastOpenedAt?: number;
  thumbnail?: string;
  summary?: string;
  ocrCompleted?: boolean;
  ocrText?: string;
  shareId?: string;
  isShared?: boolean;
}

export interface ShareLink {
  id: string;
  documentId: string;
  documentName: string;
  allowDownload: boolean;
  allowComments: boolean;
  passwordProtected: boolean;
  password?: string;
  expiresAt?: number;
  createdAt: number;
  viewCount: number;
}

export interface ActivityLog {
  id: string;
  action: string;
  documentName: string;
  timestamp: number;
  status: 'success' | 'warning' | 'error';
  details?: string;
}

export interface UserSubscription {
  plan: 'free' | 'pro' | 'business';
  monthlyQuotaDocs: number;
  usedDocsThisMonth: number;
  storageLimitBytes: number;
  usedStorageBytes: number;
  aiCreditsRemaining: number;
  validUntil?: string;
}
