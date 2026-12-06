import {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  DEFAULT_PARTNER_1_NAME,
  DEFAULT_PARTNER_2_NAME,
  DEFAULT_RELATIONSHIP_START_DATE,
} from '../config/access';
import { CATEGORIES } from '../config/categories';
import {
  CategoryId,
  CoupleSettings,
  ItemComment,
  ItemStatus,
  SavedItem,
} from '../types/board';
import { db } from './firebase';
import { handleFirestoreError, OperationType } from './firestoreError';

export function buildDefaultCoupleSettings(): CoupleSettings {
  const customTags = CATEGORIES.reduce((acc, cat) => {
    acc[cat.id] = [...cat.defaultTags];
    return acc;
  }, {} as Record<CategoryId, string[]>);

  return {
    partner1Name: DEFAULT_PARTNER_1_NAME,
    partner2Name: DEFAULT_PARTNER_2_NAME,
    relationshipStartDate: DEFAULT_RELATIONSHIP_START_DATE,
    theme: 'light',
    customTags,
  };
}

export function mapDocToItem(id: string, data: Record<string, unknown>): SavedItem {
  const toDate = (val: unknown): Date | null => {
    if (val instanceof Timestamp) return val.toDate();
    if (val && typeof (val as { toDate?: () => Date }).toDate === 'function') {
      return (val as { toDate: () => Date }).toDate();
    }
    return null;
  };

  return {
    id,
    url: String(data.url || ''),
    normalizedUrl: String(data.normalizedUrl || ''),
    domain: String(data.domain || ''),
    title: String(data.title || 'Saved link'),
    description: data.description ? String(data.description) : undefined,
    siteName: data.siteName ? String(data.siteName) : undefined,
    favicon: data.favicon ? String(data.favicon) : undefined,
    thumbnailUrl: data.thumbnailUrl ? String(data.thumbnailUrl) : undefined,
    thumbnailBase64: data.thumbnailBase64 ? String(data.thumbnailBase64) : undefined,
    category: (data.category as CategoryId) || 'dates',
    tags: Array.isArray(data.tags) ? data.tags.map(String).slice(0, 10) : [],
    note: String(data.note || ''),
    price: data.price ? String(data.price) : undefined,
    status: (data.status as ItemStatus) || 'dreaming',
    hearts:
      data.hearts && typeof data.hearts === 'object'
        ? (data.hearts as Record<string, boolean>)
        : {},
    commentCount: typeof data.commentCount === 'number' ? data.commentCount : 0,
    lastCommentText: data.lastCommentText ? String(data.lastCommentText) : undefined,
    lastCommentAuthor: data.lastCommentAuthor ? String(data.lastCommentAuthor) : undefined,
    createdBy: String(data.createdBy || ''),
    createdByName: String(data.createdByName || 'Partner'),
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

export interface CreateItemInput {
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
  createdBy: string;
  createdByName: string;
}

function sanitizeTags(tags: string[]): string[] {
  return Array.from(
    new Set(
      tags
        .map((t) => t.trim().slice(0, 40))
        .filter((t) => t.length > 0)
    )
  ).slice(0, 10);
}

export async function createSavedItem(input: CreateItemInput): Promise<string> {
  const path = 'items';
  try {
    const payload: Record<string, unknown> = {
      url: input.url.slice(0, 2000),
      normalizedUrl: input.normalizedUrl.slice(0, 2000),
      domain: input.domain.slice(0, 255),
      title: (input.title.trim() || input.domain).slice(0, 240),
      category: input.category,
      tags: sanitizeTags(input.tags),
      note: input.note.trim().slice(0, 1000),
      status: input.status,
      hearts: { [input.createdBy]: true },
      commentCount: 0,
      createdBy: input.createdBy.slice(0, 128),
      createdByName: (input.createdByName.trim() || 'Partner').slice(0, 80),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (input.description?.trim()) {
      payload.description = input.description.trim().slice(0, 1000);
    }
    if (input.siteName?.trim()) {
      payload.siteName = input.siteName.trim().slice(0, 120);
    }
    if (input.favicon?.trim()) {
      payload.favicon = input.favicon.trim().slice(0, 1000);
    }
    if (input.thumbnailUrl?.trim()) {
      payload.thumbnailUrl = input.thumbnailUrl.trim().slice(0, 2000);
    }
    if (input.thumbnailBase64?.trim()) {
      payload.thumbnailBase64 = input.thumbnailBase64.slice(0, 500000);
    }
    if (input.price?.trim()) {
      payload.price = input.price.trim().slice(0, 40);
    }

    const docRef = await addDoc(collection(db, path), payload);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export interface UpdateItemInput {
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
}

export async function updateSavedItem(
  itemId: string,
  input: UpdateItemInput
): Promise<void> {
  const path = `items/${itemId}`;
  try {
    const payload: Record<string, unknown> = {
      url: input.url.slice(0, 2000),
      normalizedUrl: input.normalizedUrl.slice(0, 2000),
      domain: input.domain.slice(0, 255),
      title: (input.title.trim() || input.domain).slice(0, 240),
      category: input.category,
      tags: sanitizeTags(input.tags),
      note: input.note.trim().slice(0, 1000),
      status: input.status,
      updatedAt: serverTimestamp(),
      description: input.description?.trim()
        ? input.description.trim().slice(0, 1000)
        : deleteField(),
      siteName: input.siteName?.trim()
        ? input.siteName.trim().slice(0, 120)
        : deleteField(),
      favicon: input.favicon?.trim()
        ? input.favicon.trim().slice(0, 1000)
        : deleteField(),
      thumbnailUrl: input.thumbnailUrl?.trim()
        ? input.thumbnailUrl.trim().slice(0, 2000)
        : deleteField(),
      thumbnailBase64: input.thumbnailBase64?.trim()
        ? input.thumbnailBase64.slice(0, 500000)
        : deleteField(),
      price: input.price?.trim() ? input.price.trim().slice(0, 40) : deleteField(),
    };

    await updateDoc(doc(db, 'items', itemId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleItemHeart(
  itemId: string,
  uid: string,
  currentHearts: Record<string, boolean>
): Promise<void> {
  const path = `items/${itemId}`;
  try {
    const nextHearts: Record<string, boolean> = {};
    Object.entries(currentHearts).forEach(([k, v]) => {
      if (v && k !== uid) nextHearts[k] = true;
    });
    if (!currentHearts[uid]) {
      nextHearts[uid] = true;
    }

    await updateDoc(doc(db, 'items', itemId), {
      hearts: nextHearts,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateItemStatus(
  itemId: string,
  status: ItemStatus
): Promise<void> {
  const path = `items/${itemId}`;
  try {
    await updateDoc(doc(db, 'items', itemId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function moveItemCategory(
  itemId: string,
  category: CategoryId
): Promise<void> {
  const path = `items/${itemId}`;
  try {
    await updateDoc(doc(db, 'items', itemId), {
      category,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteSavedItem(itemId: string): Promise<void> {
  const path = `items/${itemId}`;
  try {
    await deleteDoc(doc(db, 'items', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function addItemComment(
  itemId: string,
  authorUid: string,
  authorName: string,
  text: string,
  reaction: string | undefined,
  currentCommentCount: number
): Promise<void> {
  const commentsPath = `items/${itemId}/comments`;
  try {
    const cleanText = text.trim().slice(0, 500);
    if (!cleanText) return;

    const payload: Record<string, unknown> = {
      authorUid: authorUid.slice(0, 128),
      authorName: (authorName.trim() || 'Partner').slice(0, 80),
      text: cleanText,
      createdAt: serverTimestamp(),
    };
    if (reaction?.trim()) {
      payload.reaction = reaction.trim().slice(0, 16);
    }

    await addDoc(collection(db, commentsPath), payload);

    const previewText = reaction ? `${reaction} ${cleanText}` : cleanText;
    await updateDoc(doc(db, 'items', itemId), {
      commentCount: Math.min(10000, (currentCommentCount || 0) + 1),
      lastCommentText: previewText.slice(0, 400),
      lastCommentAuthor: (authorName.trim() || 'Partner').slice(0, 80),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, commentsPath);
  }
}

export async function deleteItemComment(
  itemId: string,
  commentId: string,
  currentCommentCount: number
): Promise<void> {
  const commentPath = `items/${itemId}/comments/${commentId}`;
  try {
    await deleteDoc(doc(db, 'items', itemId, 'comments', commentId));
    await updateDoc(doc(db, 'items', itemId), {
      commentCount: Math.max(0, (currentCommentCount || 1) - 1),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, commentPath);
  }
}

export async function fetchCommentsOnce(itemId: string): Promise<ItemComment[]> {
  const path = `items/${itemId}/comments`;
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'asc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const createdAt =
        data.createdAt instanceof Timestamp ? data.createdAt.toDate() : null;
      return {
        id: d.id,
        authorUid: String(data.authorUid || ''),
        authorName: String(data.authorName || 'Partner'),
        text: String(data.text || ''),
        reaction: data.reaction ? String(data.reaction) : undefined,
        createdAt,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveCoupleSettings(
  settings: CoupleSettings,
  updatedBy: string
): Promise<void> {
  const path = 'settings/couple';
  try {
    await setDoc(doc(db, 'settings', 'couple'), {
      partner1Name: (settings.partner1Name.trim() || DEFAULT_PARTNER_1_NAME).slice(0, 60),
      partner2Name: (settings.partner2Name.trim() || DEFAULT_PARTNER_2_NAME).slice(0, 60),
      relationshipStartDate: /^\d{4}-\d{2}-\d{2}$/.test(settings.relationshipStartDate)
        ? settings.relationshipStartDate
        : DEFAULT_RELATIONSHIP_START_DATE,
      theme: settings.theme === 'dark' ? 'dark' : 'light',
      customTags: settings.customTags,
      updatedAt: serverTimestamp(),
      updatedBy: updatedBy.slice(0, 128),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
