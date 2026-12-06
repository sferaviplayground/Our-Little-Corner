export type CategoryId = 'wedding' | 'dates' | 'places' | 'items' | 'homes';

export type ItemStatus = 'dreaming' | 'planning' | 'done';

export type SortOption = 'newest' | 'oldest' | 'loved' | 'status';

export interface SavedItem {
  id: string;
  url: string;
  normalizedUrl: string;
  domain: string;
  title: string;
  description?: string;
  siteName?: string;
  favicon?: string;
  thumbnailUrl?: string;
  thumbnailBase64?: string;
  category: CategoryId;
  tags: string[];
  note: string;
  price?: string;
  status: ItemStatus;
  hearts: Record<string, boolean>;
  commentCount?: number;
  lastCommentText?: string;
  lastCommentAuthor?: string;
  createdBy: string;
  createdByName: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface ItemComment {
  id: string;
  authorUid: string;
  authorName: string;
  text: string;
  reaction?: string;
  createdAt: Date | null;
}

export interface CoupleUser {
  uid: string;
  displayName: string;
  email: string;
  avatarColor: string;
  photoUrl?: string;
}

export interface CoupleSettings {
  partner1Name: string;
  partner2Name: string;
  relationshipStartDate: string; // YYYY-MM-DD
  theme: 'light' | 'dark';
  customTags: Record<CategoryId, string[]>;
}

export interface LinkPreviewMetadata {
  url: string;
  normalizedUrl: string;
  domain: string;
  title: string;
  description: string;
  siteName: string;
  favicon: string;
  thumbnailUrl: string;
  fromCache?: boolean;
  fetchFailed?: boolean;
  rateLimited?: boolean;
}
