import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AddEditLinkModal } from './components/AddEditLinkModal';
import { AuthGateScreen } from './components/AuthGateScreen';
import { CategoryBoardView } from './components/CategoryBoardView';
import { CelebrationBurst } from './components/CelebrationBurst';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomeBoardView } from './components/HomeBoardView';
import { ItemDetailModal } from './components/ItemDetailModal';
import { ActiveRoute, NavigationShell } from './components/NavigationShell';
import { OfflineIndicator } from './components/OfflineIndicator';
import { RandomPickerModal } from './components/RandomPickerModal';
import { SettingsView } from './components/SettingsView';
import { useAuthGate } from './hooks/useAuthGate';
import { useBoardData } from './hooks/useBoardData';
import {
  createSavedItem,
  deleteSavedItem,
  moveItemCategory,
  saveCoupleSettings,
  toggleItemHeart,
  updateItemStatus,
  updateSavedItem,
} from './services/boardService';
import { extractUrlFromShareText } from './services/urlUtils';
import { CategoryId, CoupleSettings, ItemStatus, SavedItem } from './types/board';

function BoardApplication() {
  const {
    authReady,
    user,
    accessDeniedEmail,
    authError,
    signingIn,
    signInWithGoogle,
    logout,
    dismissDenied,
  } = useAuthGate();

  const {
    items,
    loadingItems,
    hasMoreItems,
    loadMoreItems,
    coupleSettings,
    setCoupleSettings,
    syncError,
    applyOptimisticItemPatch,
    applyOptimisticDelete,
    getTagsForCategory,
  } = useBoardData(authReady, user);

  const [activeRoute, setActiveRoute] = useState<ActiveRoute>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SavedItem | null>(null);
  const [sharedIncomingUrl, setSharedIncomingUrl] = useState<string>('');
  const [defaultAddCategory, setDefaultAddCategory] =
    useState<CategoryId>('dates');

  const [detailItemId, setDetailItemId] = useState<string | null>(null);
  const [pickerState, setPickerState] = useState<{
    open: boolean;
    mode: 'any' | 'datenight';
  }>({ open: false, mode: 'any' });

  const [celebrateKey, setCelebrateKey] = useState(0);
  const triggerCelebrate = useCallback(() => {
    setCelebrateKey((k) => k + 1);
  }, []);

  // Keep dark mode class synchronized on <html>
  useEffect(() => {
    document.documentElement.classList.toggle(
      'dark',
      coupleSettings.theme === 'dark'
    );
  }, [coupleSettings.theme]);

  // Handle PWA Share Target or Bookmarklet incoming URL query params
  useEffect(() => {
    if (!user) return;
    const params = new URLSearchParams(window.location.search);
    const directUrl = params.get('addUrl') || params.get('share_url') || '';
    const textParam = params.get('share_text') || '';
    const resolved = directUrl || extractUrlFromShareText(textParam) || '';

    if (resolved) {
      setSharedIncomingUrl(resolved);
      setEditingItem(null);
      setAddModalOpen(true);
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [user]);

  // Keyboard shortcuts on desktop: N (add), / (search), Escape (close modals)
  useEffect(() => {
    if (!user) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        setAddModalOpen(false);
        setDetailItemId(null);
        setPickerState((prev) => ({ ...prev, open: false }));
        return;
      }

      if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        setEditingItem(null);
        setSharedIncomingUrl('');
        setDefaultAddCategory(
          activeRoute !== 'home' && activeRoute !== 'settings'
            ? activeRoute
            : 'dates'
        );
        setAddModalOpen(true);
      } else if (e.key === '/') {
        e.preventDefault();
        setActiveRoute('home');
        window.setTimeout(() => searchInputRef.current?.focus(), 60);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [user, activeRoute]);

  const detailItem = useMemo(
    () => items.find((i) => i.id === detailItemId) || null,
    [items, detailItemId]
  );

  const handleOpenAdd = useCallback(
    (categoryOverride?: CategoryId) => {
      setEditingItem(null);
      setSharedIncomingUrl('');
      setDefaultAddCategory(
        categoryOverride ||
          (activeRoute !== 'home' && activeRoute !== 'settings'
            ? activeRoute
            : 'dates')
      );
      setAddModalOpen(true);
    },
    [activeRoute]
  );

  const handleToggleHeart = useCallback(
    async (item: SavedItem) => {
      if (!user) return;
      const nextHearts = { ...(item.hearts || {}) };
      if (nextHearts[user.uid]) {
        delete nextHearts[user.uid];
      } else {
        nextHearts[user.uid] = true;
      }
      applyOptimisticItemPatch(item.id, { hearts: nextHearts });
      await toggleItemHeart(item.id, user.uid, item.hearts || {});
    },
    [user, applyOptimisticItemPatch]
  );

  const handleCycleStatus = useCallback(
    async (item: SavedItem, nextStatus: ItemStatus) => {
      applyOptimisticItemPatch(item.id, { status: nextStatus });
      if (nextStatus === 'done') {
        triggerCelebrate();
      }
      await updateItemStatus(item.id, nextStatus);
    },
    [applyOptimisticItemPatch, triggerCelebrate]
  );

  const handleMoveCategory = useCallback(
    async (item: SavedItem, category: CategoryId) => {
      applyOptimisticItemPatch(item.id, { category });
      await moveItemCategory(item.id, category);
    },
    [applyOptimisticItemPatch]
  );

  const handleDeleteItem = useCallback(
    async (item: SavedItem) => {
      applyOptimisticDelete(item.id);
      await deleteSavedItem(item.id);
    },
    [applyOptimisticDelete]
  );

  const handleSaveItem = async (payload: {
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
  }) => {
    if (!user) return;

    if (editingItem) {
      await updateSavedItem(editingItem.id, payload);
    } else {
      const displayName =
        user.displayName || user.email?.split('@')[0] || 'Partner';
      await createSavedItem({
        ...payload,
        createdBy: user.uid,
        createdByName: displayName,
      });
      triggerCelebrate();
    }

    // Persist any newly typed tags onto the board's custom tag list
    const existingBoardTags = getTagsForCategory(payload.category);
    const mergedTags = Array.from(
      new Set([...existingBoardTags, ...payload.tags])
    ).slice(0, 20);
    if (mergedTags.length > existingBoardTags.length) {
      const nextSettings: CoupleSettings = {
        ...coupleSettings,
        customTags: {
          ...coupleSettings.customTags,
          [payload.category]: mergedTags,
        },
      };
      setCoupleSettings(nextSettings);
      await saveCoupleSettings(nextSettings, user.uid);
    }
  };

  const handleAddTagToBoard = async (categoryId: CategoryId, tag: string) => {
    if (!user) return;
    const existing = getTagsForCategory(categoryId);
    if (existing.includes(tag)) return;
    const nextSettings: CoupleSettings = {
      ...coupleSettings,
      customTags: {
        ...coupleSettings.customTags,
        [categoryId]: [...existing, tag].slice(0, 20),
      },
    };
    setCoupleSettings(nextSettings);
    await saveCoupleSettings(nextSettings, user.uid);
  };

  const handleSaveSettings = async (next: CoupleSettings) => {
    if (!user) return;
    setCoupleSettings(next);
    await saveCoupleSettings(next, user.uid);
  };

  const handleToggleTheme = async () => {
    const nextTheme: 'light' | 'dark' =
      coupleSettings.theme === 'dark' ? 'light' : 'dark';
    const next: CoupleSettings = { ...coupleSettings, theme: nextTheme };
    setCoupleSettings(next);
    if (user) {
      await saveCoupleSettings(next, user.uid);
    }
  };

  if (!authReady || !user) {
    return (
      <AuthGateScreen
        loading={!authReady}
        signingIn={signingIn}
        accessDeniedEmail={accessDeniedEmail}
        authError={authError}
        onSignIn={signInWithGoogle}
        onDismissDenied={dismissDenied}
      />
    );
  }

  const currentUserName =
    user.displayName || user.email?.split('@')[0] || 'Partner';

  return (
    <>
      <NavigationShell
        activeRoute={activeRoute}
        onNavigate={(route) => setActiveRoute(route)}
        onOpenAdd={() => handleOpenAdd()}
        coupleSettings={coupleSettings}
        onToggleTheme={handleToggleTheme}
        items={items}
      >
        {syncError && (
          <div
            role="alert"
            className="mb-5 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 px-4 py-3 text-xs text-amber-900 dark:text-amber-100"
          >
            {syncError}
          </div>
        )}

        {activeRoute === 'home' && (
          <HomeBoardView
            items={items}
            loading={loadingItems}
            coupleSettings={coupleSettings}
            currentUid={user.uid}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            searchInputRef={searchInputRef}
            onSelectCategory={(cat) => setActiveRoute(cat)}
            onOpenDetail={(item) => setDetailItemId(item.id)}
            onToggleHeart={handleToggleHeart}
            onCycleStatus={handleCycleStatus}
            onOpenRandomPicker={(mode) => setPickerState({ open: true, mode })}
            onOpenAdd={(cat) => handleOpenAdd(cat)}
          />
        )}

        {activeRoute !== 'home' && activeRoute !== 'settings' && (
          <CategoryBoardView
            categoryId={activeRoute}
            items={items}
            categoryTags={getTagsForCategory(activeRoute)}
            currentUid={user.uid}
            hasMoreItems={hasMoreItems}
            onLoadMore={loadMoreItems}
            onAddTagToBoard={handleAddTagToBoard}
            onOpenDetail={(item) => setDetailItemId(item.id)}
            onToggleHeart={handleToggleHeart}
            onCycleStatus={handleCycleStatus}
            onOpenAdd={(cat) => handleOpenAdd(cat)}
            onOpenRandomDateNight={
              activeRoute === 'dates'
                ? () => setPickerState({ open: true, mode: 'datenight' })
                : undefined
            }
          />
        )}

        {activeRoute === 'settings' && (
          <SettingsView
            coupleSettings={coupleSettings}
            userEmail={user.email || ''}
            items={items}
            onSaveSettings={handleSaveSettings}
            onSignOut={logout}
          />
        )}
      </NavigationShell>

      <AddEditLinkModal
        isOpen={addModalOpen}
        editingItem={editingItem}
        initialUrl={sharedIncomingUrl}
        defaultCategory={defaultAddCategory}
        existingItems={items}
        customTagsByCategory={coupleSettings.customTags}
        onClose={() => {
          setAddModalOpen(false);
          setEditingItem(null);
          setSharedIncomingUrl('');
        }}
        onJumpToExisting={(existing) => setDetailItemId(existing.id)}
        onSave={handleSaveItem}
      />

      <ItemDetailModal
        item={detailItem}
        currentUid={user.uid}
        currentUserName={currentUserName}
        onClose={() => setDetailItemId(null)}
        onEdit={(item) => {
          setDetailItemId(null);
          setEditingItem(item);
          setAddModalOpen(true);
        }}
        onDelete={handleDeleteItem}
        onToggleHeart={handleToggleHeart}
        onChangeStatus={handleCycleStatus}
        onMoveCategory={handleMoveCategory}
      />

      <RandomPickerModal
        isOpen={pickerState.open}
        mode={pickerState.mode}
        items={items}
        onClose={() => setPickerState((prev) => ({ ...prev, open: false }))}
        onOpenDetail={(item) => setDetailItemId(item.id)}
        onCelebrate={triggerCelebrate}
      />

      <CelebrationBurst triggerKey={celebrateKey} />
      <OfflineIndicator />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BoardApplication />
    </ErrorBoundary>
  );
}
