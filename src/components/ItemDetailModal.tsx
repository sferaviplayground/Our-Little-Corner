import React, { useEffect, useState } from 'react';
import {
  Check,
  ExternalLink,
  FolderInput,
  Heart,
  Pencil,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP, STATUS_OPTIONS } from '../config/categories';
import {
  addItemComment,
  deleteItemComment,
  fetchCommentsOnce,
} from '../services/boardService';
import { isSafeHttpUrl } from '../services/urlUtils';
import { CategoryId, ItemComment, ItemStatus, SavedItem } from '../types/board';
import { ThumbnailImage } from './ThumbnailImage';

interface ItemDetailModalProps {
  item: SavedItem | null;
  currentUid: string;
  currentUserName: string;
  onClose: () => void;
  onEdit: (item: SavedItem) => void;
  onDelete: (item: SavedItem) => Promise<void>;
  onToggleHeart: (item: SavedItem) => void;
  onChangeStatus: (item: SavedItem, status: ItemStatus) => void;
  onMoveCategory: (item: SavedItem, category: CategoryId) => Promise<void>;
}

const QUICK_REACTIONS = ['♥', '✨', '😍', '🙌', '🌿'];

export const ItemDetailModal: React.FC<ItemDetailModalProps> = ({
  item,
  currentUid,
  currentUserName,
  onClose,
  onEdit,
  onDelete,
  onToggleHeart,
  onChangeStatus,
  onMoveCategory,
}) => {
  const [comments, setComments] = useState<ItemComment[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [selectedReaction, setSelectedReaction] = useState<string>('');
  const [sendingComment, setSendingComment] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showMoveMenu, setShowMoveMenu] = useState(false);

  useEffect(() => {
    if (!item) return;
    setConfirmDelete(false);
    setShowMoveMenu(false);
    setCommentText('');
    setSelectedReaction('');
    setLoadingComments(true);
    fetchCommentsOnce(item.id)
      .then(setComments)
      .catch(() => setComments([]))
      .finally(() => setLoadingComments(false));
  }, [item?.id]);

  if (!item) return null;

  const cat = CATEGORY_MAP[item.category];
  const heartCount = Object.values(item.hearts || {}).filter(Boolean).length;
  const isHeartedByMe = Boolean(item.hearts?.[currentUid]);
  const bothLoveIt = heartCount >= 2;

  const handleSendComment = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = commentText.trim();
    if (!cleaned) return;
    setSendingComment(true);
    try {
      await addItemComment(
        item.id,
        currentUid,
        currentUserName,
        cleaned,
        selectedReaction || undefined,
        comments.length
      );
      setCommentText('');
      setSelectedReaction('');
      const refreshed = await fetchCommentsOnce(item.id);
      setComments(refreshed);
    } finally {
      setSendingComment(false);
    }
  };

  const handleRemoveComment = async (commentId: string) => {
    await deleteItemComment(item.id, commentId, comments.length);
    setComments((prev) => prev.filter((c) => c.id !== commentId));
  };

  const handleConfirmDelete = async () => {
    setDeleting(true);
    try {
      await onDelete(item);
      onClose();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
    >
      <div className="w-full sm:max-w-3xl max-h-[92dvh] flex flex-col rounded-t-[28px] sm:rounded-[28px] bg-[var(--bg-canvas)] border border-[var(--border-hairline)] shadow-2xl overflow-hidden">
        {/* Top Bar */}
        <div className="px-5 sm:px-6 py-3.5 border-b border-[var(--border-hairline)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)] truncate">
            <span aria-hidden="true">{cat.emoji}</span>
            <span className="truncate">{cat.label}</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onEdit(item)}
              aria-label="Edit item"
              className="min-h-[40px] px-3 rounded-xl hover:bg-[var(--bg-surface-warm)] text-xs font-medium text-[var(--text-secondary)] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>

            <button
              type="button"
              onClick={() => setShowMoveMenu((v) => !v)}
              aria-label="Move to another board"
              className="min-h-[40px] px-3 rounded-xl hover:bg-[var(--bg-surface-warm)] text-xs font-medium text-[var(--text-secondary)] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <FolderInput className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Move</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close detail view"
              className="w-10 h-10 rounded-xl hover:bg-[var(--bg-surface-warm)] flex items-center justify-center text-[var(--text-muted)] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Move Board Drawer */}
        {showMoveMenu && (
          <div className="px-6 py-3 bg-[var(--bg-surface-warm)] border-b border-[var(--border-hairline)] flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[var(--text-secondary)] mr-1">
              Move to:
            </span>
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={async () => {
                  if (c.id !== item.category) {
                    await onMoveCategory(item, c.id);
                  }
                  setShowMoveMenu(false);
                }}
                className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                  c.id === item.category
                    ? 'bg-[#07553B] text-[#FAF8EC] dark:bg-[#CED46A] dark:text-[#042419]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-hairline)]'
                }`}
              >
                <span>{c.emoji}</span>
                <span>{c.shortLabel}</span>
              </button>
            ))}
          </div>
        )}

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div className="rounded-2xl overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <ThumbnailImage
                url={item.url}
                thumbnailBase64={item.thumbnailBase64}
                thumbnailUrl={item.thumbnailUrl}
                favicon={item.favicon}
                domain={item.domain}
                title={item.title}
                category={item.category}
                aspectClass="aspect-[4/3]"
              />
            </div>

            <div className="space-y-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)] leading-snug">
                  {item.title}
                </h2>
                <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--text-muted)]">
                  <span className="font-medium text-[var(--text-secondary)]">
                    {item.siteName || item.domain}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Added by {item.createdByName}</span>
                  {item.createdAt && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>
                        {item.createdAt.toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </>
                  )}
                  {item.price && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#07553B] dark:text-[#CED46A]">
                        {item.price}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {item.description && (
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {item.description}
                </p>
              )}

              {item.note && (
                <div className="rounded-2xl bg-[var(--bg-surface-warm)] p-4 text-sm text-[var(--text-primary)] leading-relaxed">
                  “{item.note}”
                </div>
              )}

              {item.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 text-xs text-[var(--text-muted)]">
                  {item.tags.map((tag) => (
                    <span key={tag}>#{tag}</span>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {isSafeHttpUrl(item.url) && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#07553B] hover:bg-[#05422D] text-[#FAF8EC] text-sm font-medium inline-flex items-center gap-2"
                  >
                    <span>Visit link</span>
                    <ExternalLink className="w-4 h-4 text-[#CED46A]" />
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => onToggleHeart(item)}
                  className={`min-h-[44px] px-4 py-2 rounded-2xl text-sm font-medium inline-flex items-center gap-2 border transition-colors cursor-pointer ${
                    bothLoveIt
                      ? 'bg-[#CED46A] text-[#053323] border-[#CED46A]'
                      : isHeartedByMe
                      ? 'bg-[var(--bg-surface-warm)] text-[#07553B] dark:text-[#CED46A] border-[#07553B]/30'
                      : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-hairline)]'
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 ${
                      isHeartedByMe || bothLoveIt ? 'fill-current' : ''
                    }`}
                  />
                  <span>
                    {bothLoveIt
                      ? 'Both love it!'
                      : isHeartedByMe
                      ? 'Hearted'
                      : 'Heart'}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Status Timeline */}
          <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4">
            <h3 className="text-xs font-semibold text-[var(--text-secondary)] mb-3">
              Progress timeline
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {STATUS_OPTIONS.map((st) => {
                const active = item.status === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onChangeStatus(item, st.id)}
                    className={`min-h-[48px] p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-[#07553B] text-[#FAF8EC] border-[#07553B] dark:bg-[#CED46A] dark:text-[#042419] dark:border-[#CED46A]'
                        : 'bg-[var(--bg-surface-warm)] text-[var(--text-secondary)] border-transparent hover:border-[var(--border-hairline)]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span>
                        {st.emoji} {st.label}
                      </span>
                      {active && <Check className="w-3.5 h-3.5" />}
                    </div>
                    <p
                      className={`mt-0.5 text-[11px] hidden sm:block ${
                        active ? 'opacity-85' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {st.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Comments & Reactions */}
          <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4 sm:p-5 space-y-4">
            <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
              Little notes &amp; replies
            </h3>

            {loadingComments ? (
              <p className="text-xs text-[var(--text-muted)]">Loading notes...</p>
            ) : comments.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                No replies yet — leave a quick reaction or thought for each other.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {comments.map((c) => (
                  <li
                    key={c.id}
                    className="rounded-2xl bg-[var(--bg-surface-warm)] px-3.5 py-2.5 flex items-start justify-between gap-3"
                  >
                    <div className="text-sm">
                      <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                        <span className="font-semibold text-[var(--text-primary)]">
                          {c.authorName}
                        </span>
                        {c.createdAt && (
                          <span>
                            {c.createdAt.toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                            })}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[var(--text-secondary)]">
                        {c.reaction && <span className="mr-1.5">{c.reaction}</span>}
                        {c.text}
                      </p>
                    </div>
                    {c.authorUid === currentUid && (
                      <button
                        type="button"
                        onClick={() => handleRemoveComment(c.id)}
                        aria-label="Delete reply"
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-rose-600 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={handleSendComment} className="space-y-2.5">
              <div className="flex items-center gap-1.5">
                {QUICK_REACTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() =>
                      setSelectedReaction((prev) => (prev === emoji ? '' : emoji))
                    }
                    className={`w-9 h-9 rounded-xl text-base flex items-center justify-center transition-colors cursor-pointer ${
                      selectedReaction === emoji
                        ? 'bg-[#CED46A] text-[#053323]'
                        : 'bg-[var(--bg-surface-warm)] hover:bg-[#CED46A]/40'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  maxLength={500}
                  placeholder="Write a reply..."
                  className="flex-1 min-h-[44px] px-3.5 rounded-2xl bg-[var(--bg-surface-warm)] text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#07553B]"
                />
                <button
                  type="submit"
                  disabled={sendingComment || !commentText.trim()}
                  className="min-h-[44px] px-4 rounded-2xl bg-[#07553B] text-[#FAF8EC] text-sm font-medium inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-4 h-4 text-[#CED46A]" />
                  <span>Reply</span>
                </button>
              </div>
            </form>
          </div>

          {/* Delete with friendly inline confirm */}
          <div className="pt-2 flex items-center justify-between border-t border-[var(--border-hairline)]">
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="min-h-[42px] px-3 rounded-xl text-xs font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove pin</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-[var(--text-secondary)]">
                  Remove this pin from your board?
                </span>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleConfirmDelete}
                  className="min-h-[40px] px-3.5 rounded-xl bg-rose-600 text-white text-xs font-medium cursor-pointer"
                >
                  {deleting ? 'Removing...' : 'Yes, remove it'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="min-h-[40px] px-3 rounded-xl text-xs text-[var(--text-muted)] cursor-pointer"
                >
                  Keep it
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
