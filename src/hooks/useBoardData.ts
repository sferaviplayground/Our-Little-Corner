import { User } from 'firebase/auth';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
} from 'firebase/firestore';
import { useCallback, useEffect, useState } from 'react';
import { CATEGORIES } from '../config/categories';
import { buildDefaultCoupleSettings, mapDocToItem } from '../services/boardService';
import { db } from '../services/firebase';
import { handleFirestoreError, OperationType } from '../services/firestoreError';
import {
  CategoryId,
  CoupleSettings,
  CoupleUser,
  SavedItem,
} from '../types/board';

export function useBoardData(authReady: boolean, user: User | null) {
  const [items, setItems] = useState<SavedItem[]>([]);
  const [loadingItems, setLoadingItems] = useState(true);
  const [itemsLimit, setItemsLimit] = useState(120);
  const [hasMoreItems, setHasMoreItems] = useState(false);

  const [coupleSettings, setCoupleSettings] = useState<CoupleSettings>(
    buildDefaultCoupleSettings
  );
  const [partners, setPartners] = useState<Record<string, CoupleUser>>({});
  const [syncError, setSyncError] = useState<string | null>(null);

  const uid = user?.uid;

  // Live items listener (only active once authenticated & verified)
  useEffect(() => {
    if (!authReady || !uid) {
      setItems([]);
      setLoadingItems(false);
      return;
    }

    setLoadingItems(true);
    const itemsPath = 'items';
    const q = query(
      collection(db, itemsPath),
      orderBy('createdAt', 'desc'),
      limit(itemsLimit)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const mapped = snapshot.docs.map((d) =>
          mapDocToItem(d.id, d.data() as Record<string, unknown>)
        );
        setItems(mapped);
        setHasMoreItems(snapshot.docs.length >= itemsLimit);
        setLoadingItems(false);
        setSyncError(null);
      },
      (error) => {
        setLoadingItems(false);
        setSyncError('Unable to sync your board. Check your permissions or connection.');
        handleFirestoreError(error, OperationType.LIST, itemsPath);
      }
    );

    return unsubscribe;
  }, [authReady, uid, itemsLimit]);

  // Live couple settings listener
  useEffect(() => {
    if (!authReady || !uid) return;
    const settingsPath = 'settings/couple';
    const unsubscribe = onSnapshot(
      doc(db, 'settings', 'couple'),
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data();
        const defaults = buildDefaultCoupleSettings();
        const customTags = { ...defaults.customTags };
        if (data.customTags && typeof data.customTags === 'object') {
          CATEGORIES.forEach((cat) => {
            const raw = (data.customTags as Record<string, unknown>)[cat.id];
            if (Array.isArray(raw)) {
              customTags[cat.id] = raw.map(String).slice(0, 20);
            }
          });
        }
        const rawP1 = String(data.partner1Name || defaults.partner1Name);
        const rawP2 = String(data.partner2Name || defaults.partner2Name);
        const rawDate = String(
          data.relationshipStartDate || defaults.relationshipStartDate
        );

        setCoupleSettings({
          partner1Name: rawP1 === 'Alex' ? defaults.partner1Name : rawP1,
          partner2Name: rawP2 === 'Sam' ? defaults.partner2Name : rawP2,
          relationshipStartDate:
            rawDate === '2023-06-14'
              ? defaults.relationshipStartDate
              : rawDate,
          theme: data.theme === 'dark' ? 'dark' : 'light',
          customTags,
        });
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, settingsPath);
      }
    );
    return unsubscribe;
  }, [authReady, uid]);

  // Live partner profiles listener
  useEffect(() => {
    if (!authReady || !uid) return;
    const usersPath = 'users';
    const q = query(collection(db, usersPath), limit(4));
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const next: Record<string, CoupleUser> = {};
        snap.docs.forEach((d) => {
          const data = d.data();
          next[d.id] = {
            uid: String(data.uid || d.id),
            displayName: String(data.displayName || 'Partner'),
            email: String(data.email || ''),
            avatarColor: String(data.avatarColor || '#07553B'),
            photoUrl: data.photoUrl ? String(data.photoUrl) : undefined,
          };
        });
        setPartners(next);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, usersPath);
      }
    );
    return unsubscribe;
  }, [authReady, uid]);

  const loadMoreItems = useCallback(() => {
    setItemsLimit((prev) => prev + 100);
  }, []);

  // Optimistic item update helper for instant heart/status feedback
  const applyOptimisticItemPatch = useCallback(
    (itemId: string, patch: Partial<SavedItem>) => {
      setItems((prev) =>
        prev.map((item) => (item.id === itemId ? { ...item, ...patch } : item))
      );
    },
    []
  );

  // Optimistic delete helper
  const applyOptimisticDelete = useCallback((itemId: string) => {
    setItems((prev) => prev.filter((item) => item.id !== itemId));
  }, []);

  return {
    items,
    loadingItems,
    hasMoreItems,
    loadMoreItems,
    coupleSettings,
    setCoupleSettings,
    partners,
    syncError,
    applyOptimisticItemPatch,
    applyOptimisticDelete,
    partnerCount: Math.max(2, Object.keys(partners).length),
    getTagsForCategory: (category: CategoryId) =>
      coupleSettings.customTags[category] || [],
  };
}
