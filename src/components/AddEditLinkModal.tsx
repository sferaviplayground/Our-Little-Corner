import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ImagePlus,
  Link2,
  Loader2,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import { CATEGORIES, STATUS_OPTIONS } from '../config/categories';
import { compressImageToBase64 } from '../services/imageCompress';
import { fetchLinkPreview } from '../services/linkPreview';
import { isSafeHttpUrl, normalizeAndValidateUrl } from '../services/urlUtils';
import { CategoryId, ItemStatus, SavedItem } from '../types/board';
import { ThumbnailImage } from './ThumbnailImage';

interface AddEditLinkModalProps {
  isOpen: boolean;
  editingItem: SavedItem | null;
  initialUrl?: string;
  defaultCategory: CategoryId;
  existingItems: SavedItem[];
  customTagsByCategory: Record<CategoryId, string[]>;
  onClose: () => void;
  onJumpToExisting: (item: SavedItem) => void;
  onSave: (payload: {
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
  }) => Promise<void>;
}

export const AddEditLinkModal: React.FC<AddEditLinkModalProps> = ({
  isOpen,
  editingItem,
  initialUrl = '',
  defaultCategory,
  existingItems,
  customTagsByCategory,
  onClose,
  onJumpToExisting,
  onSave,
}) => {
  const [urlInput, setUrlInput] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [siteName, setSiteName] = useState('');
  const [favicon, setFavicon] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [thumbnailBase64, setThumbnailBase64] = useState('');
  const [category, setCategory] = useState<CategoryId>(defaultCategory);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [customTagInput, setCustomTagInput] = useState('');
  const [note, setNote] = useState('');
  const [price, setPrice] = useState('');
  const [status, setStatus] = useState<ItemStatus>('dreaming');

  const [fetchingPreview, setFetchingPreview] = useState(false);
  const [previewNotice, setPreviewNotice] = useState<string | null>(null);
  const [showImageOverride, setShowImageOverride] = useState(false);
  const [compressingImage, setCompressingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const lastFetchedUrlRef = useRef<string>('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Initialize form state whenever modal opens
  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    setPreviewNotice(null);
    setShowImageOverride(false);

    if (editingItem) {
      setUrlInput(editingItem.url);
      setTitle(editingItem.title);
      setDescription(editingItem.description || '');
      setSiteName(editingItem.siteName || editingItem.domain);
      setFavicon(editingItem.favicon || '');
      setThumbnailUrl(editingItem.thumbnailUrl || '');
      setThumbnailBase64(editingItem.thumbnailBase64 || '');
      setCategory(editingItem.category);
      setSelectedTags(editingItem.tags || []);
      setNote(editingItem.note || '');
      setPrice(editingItem.price || '');
      setStatus(editingItem.status || 'dreaming');
      lastFetchedUrlRef.current = editingItem.normalizedUrl;
    } else {
      setUrlInput(initialUrl);
      setTitle('');
      setDescription('');
      setSiteName('');
      setFavicon('');
      setThumbnailUrl('');
      setThumbnailBase64('');
      setCategory(defaultCategory);
      setSelectedTags([]);
      setNote('');
      setPrice('');
      setStatus('dreaming');
      lastFetchedUrlRef.current = '';
    }
  }, [isOpen, editingItem, initialUrl, defaultCategory]);

  const validated = useMemo(
    () => normalizeAndValidateUrl(urlInput),
    [urlInput]
  );

  const duplicateItem = useMemo(() => {
    if (!validated.valid) return null;
    return (
      existingItems.find(
        (item) =>
          item.normalizedUrl === validated.normalizedUrl &&
          item.id !== editingItem?.id
      ) || null
    );
  }, [validated, existingItems, editingItem]);

  const runPreviewFetch = async (raw: string, force = false) => {
    const check = normalizeAndValidateUrl(raw);
    if (!check.valid) return;
    if (!force && lastFetchedUrlRef.current === check.normalizedUrl) return;

    lastFetchedUrlRef.current = check.normalizedUrl;
    setFetchingPreview(true);
    setPreviewNotice(null);

    try {
      const meta = await fetchLinkPreview(check.url, force);
      setTitle((prev) => (prev.trim() && !force ? prev : meta.title));
      setDescription(meta.description);
      setSiteName(meta.siteName);
      setFavicon(meta.favicon);
      if (meta.thumbnailUrl && (!thumbnailBase64 || force)) {
        setThumbnailUrl(meta.thumbnailUrl);
        if (force) setThumbnailBase64('');
      }

      if (meta.rateLimited) {
        setPreviewNotice(
          'Preview service is busy right now — you can still type a title or upload a photo.'
        );
      } else if (meta.fetchFailed) {
        setPreviewNotice(
          'Could not read preview automatically — feel free to enter a title or upload an image.'
        );
      }
    } catch {
      setPreviewNotice('Saved link details can be filled in manually.');
    } finally {
      setFetchingPreview(false);
    }
  };

  // Auto-fetch preview smoothly when a valid URL is pasted or passed via share_target
  useEffect(() => {
    if (!isOpen || editingItem) return;
    if (!validated.valid) return;
    const timer = window.setTimeout(() => {
      runPreviewFetch(urlInput);
    }, 450);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlInput, isOpen, editingItem]);

  const availableTags = useMemo(() => {
    const base = customTagsByCategory[category] || [];
    return Array.from(new Set([...base, ...selectedTags]));
  }, [customTagsByCategory, category, selectedTags]);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag)
        ? prev.filter((t) => t !== tag)
        : prev.length < 10
        ? [...prev, tag]
        : prev
    );
  };

  const handleAddCustomTag = () => {
    const cleaned = customTagInput.trim().slice(0, 40);
    if (!cleaned) return;
    if (!selectedTags.includes(cleaned) && selectedTags.length < 10) {
      setSelectedTags((prev) => [...prev, cleaned]);
    }
    setCustomTagInput('');
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCompressingImage(true);
    setErrorMsg(null);
    try {
      const base64 = await compressImageToBase64(file);
      setThumbnailBase64(base64);
      setThumbnailUrl('');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not process image.'
      );
    } finally {
      setCompressingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!validated.valid) {
      setErrorMsg(validated.error || 'Please enter a valid web link.');
      return;
    }

    if (duplicateItem) {
      setErrorMsg('You already saved this one!');
      return;
    }

    const safeCustomThumb = thumbnailUrl.trim();
    if (safeCustomThumb && !isSafeHttpUrl(safeCustomThumb)) {
      setErrorMsg('Custom thumbnail URL must start with http:// or https://');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        url: validated.url,
        normalizedUrl: validated.normalizedUrl,
        domain: validated.domain,
        title: (title.trim() || siteName || validated.domain).slice(0, 240),
        description: description.trim() || undefined,
        siteName: siteName.trim() || validated.domain,
        favicon: favicon.trim() || undefined,
        thumbnailUrl: thumbnailBase64 ? undefined : safeCustomThumb || undefined,
        thumbnailBase64: thumbnailBase64 || undefined,
        category,
        tags: selectedTags,
        note: note.trim(),
        price: price.trim() || undefined,
        status,
      });
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not save this link.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={editingItem ? 'Edit saved link' : 'Save a new link'}
    >
      <div className="w-full sm:max-w-2xl max-h-[92dvh] flex flex-col rounded-t-[28px] sm:rounded-[28px] bg-[var(--bg-canvas)] border border-[var(--border-hairline)] shadow-2xl overflow-hidden">
        {/* Mobile grab handle */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-[var(--text-muted)]/30" />
        </div>

        {/* Header */}
        <div className="px-6 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
            {editingItem ? 'Edit pinned link' : 'Pin something new'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-[var(--text-muted)] hover:bg-[var(--bg-surface-warm)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto px-6 py-5 space-y-5"
        >
          {/* 1. URL Input */}
          <div>
            <label
              htmlFor="link-url-input"
              className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
            >
              Website link
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Link2 className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="link-url-input"
                  type="text"
                  inputMode="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://..."
                  autoFocus={!editingItem}
                  className="w-full min-h-[46px] pl-10 pr-3 py-2.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)] focus:border-[#07553B] dark:focus:border-[#CED46A] focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => runPreviewFetch(urlInput, true)}
                disabled={!validated.valid || fetchingPreview}
                title="Refresh link preview"
                className="min-h-[46px] px-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)] disabled:opacity-50 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                {fetchingPreview ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <RefreshCw className="w-4 h-4" />
                )}
                <span className="hidden sm:inline">Fetch</span>
              </button>
            </div>

            {duplicateItem && (
              <div className="mt-2.5 rounded-2xl bg-[#CED46A]/35 dark:bg-[#134E3A] border border-[#07553B]/20 px-4 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-primary)]">
                  <AlertCircle className="w-4 h-4 shrink-0 text-[#07553B] dark:text-[#CED46A]" />
                  <span>You already saved this one!</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onJumpToExisting(duplicateItem);
                  }}
                  className="min-h-[36px] px-3 py-1 rounded-xl bg-[#07553B] text-[#FAF8EC] text-xs font-medium shrink-0 cursor-pointer"
                >
                  View existing
                </button>
              </div>
            )}

            {previewNotice && (
              <p className="mt-2 text-xs text-[var(--text-muted)]">
                {previewNotice}
              </p>
            )}
          </div>

          {/* 2. Live Preview Card */}
          {(validated.valid || editingItem) && (
            <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] overflow-hidden">
              <div className="grid grid-cols-1 sm:grid-cols-5">
                <div className="sm:col-span-2 relative min-h-[140px]">
                  {fetchingPreview ? (
                    <div className="w-full h-full min-h-[140px] animate-pulse bg-[var(--bg-surface-warm)] flex items-center justify-center text-xs text-[var(--text-muted)]">
                      Fetching preview...
                    </div>
                  ) : (
                    <ThumbnailImage
                      url={validated.url || editingItem?.url}
                      thumbnailBase64={thumbnailBase64}
                      thumbnailUrl={thumbnailUrl}
                      favicon={favicon}
                      domain={validated.domain || editingItem?.domain || 'link'}
                      title={title || 'Link preview'}
                      category={category}
                      className="w-full h-full min-h-[140px]"
                    />
                  )}
                </div>

                <div className="sm:col-span-3 p-4 flex flex-col justify-between gap-3">
                  <div>
                    <label
                      htmlFor="link-title-input"
                      className="block text-[11px] font-medium text-[var(--text-muted)] mb-1"
                    >
                      Title
                    </label>
                    <input
                      id="link-title-input"
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Give this pin a name..."
                      maxLength={240}
                      className="w-full px-3 py-2 rounded-xl bg-[var(--bg-surface-warm)] text-sm font-semibold text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#07553B]"
                    />
                    <p className="mt-1.5 text-xs text-[var(--text-muted)] truncate">
                      {siteName || validated.domain}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowImageOverride((v) => !v)}
                      className="min-h-[36px] px-3 py-1 rounded-xl bg-[var(--bg-surface-warm)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <ImagePlus className="w-3.5 h-3.5" />
                      <span>Change photo</span>
                    </button>

                    {(thumbnailUrl || thumbnailBase64) && (
                      <button
                        type="button"
                        onClick={() => {
                          setThumbnailBase64('');
                          setThumbnailUrl('');
                        }}
                        className="min-h-[36px] px-2.5 py-1 rounded-xl text-xs text-[var(--text-muted)] hover:text-rose-600 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Clear photo</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {showImageOverride && (
                <div className="p-4 border-t border-[var(--border-hairline)] bg-[var(--bg-surface-warm)] space-y-3">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="url"
                      value={thumbnailUrl}
                      onChange={(e) => {
                        setThumbnailUrl(e.target.value);
                        setThumbnailBase64('');
                      }}
                      placeholder="Paste custom image URL (https://...)"
                      className="flex-1 min-h-[42px] px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)]"
                    />
                    <label className="min-h-[42px] px-4 rounded-xl bg-[#07553B] text-[#FAF8EC] text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0">
                      {compressingImage ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <ImagePlus className="w-3.5 h-3.5 text-[#CED46A]" />
                      )}
                      <span>
                        {compressingImage ? 'Compressing...' : 'Upload photo'}
                      </span>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="sr-only"
                      />
                    </label>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Uploaded photos are resized and compressed right on your device before saving.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* 3. Choose Category (Required) */}
          <div>
            <span className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
              Which board?
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {CATEGORIES.map((cat) => {
                const selected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`min-h-[44px] px-3 py-2 rounded-2xl border text-left text-xs font-medium flex items-center gap-2 transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#07553B] text-[#FAF8EC] border-[#07553B] dark:bg-[#CED46A] dark:text-[#042419] dark:border-[#CED46A]'
                        : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:bg-[var(--bg-surface-warm)]'
                    }`}
                  >
                    <span aria-hidden="true">{cat.emoji}</span>
                    <span className="truncate">{cat.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Optional Sub-tags */}
          <div>
            <span className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
              Sub-tags (optional)
            </span>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {availableTags.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#CED46A] text-[#053323] font-semibold'
                        : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-hairline)] hover:bg-[var(--bg-surface-warm)]'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={customTagInput}
                onChange={(e) => setCustomTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomTag();
                  }
                }}
                placeholder="Add custom tag..."
                maxLength={40}
                className="flex-1 min-h-[40px] px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)]"
              />
              <button
                type="button"
                onClick={handleAddCustomTag}
                className="min-h-[40px] px-3.5 rounded-xl bg-[var(--bg-surface-warm)] text-xs font-medium text-[var(--text-primary)] cursor-pointer"
              >
                Add tag
              </button>
            </div>
          </div>

          {/* 5. Personal Note & Optional Price & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="link-note-input"
                className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
              >
                Personal note
              </label>
              <textarea
                id="link-note-input"
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={1000}
                placeholder="Love the arch in this one! Or: great spot for our anniversary..."
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)] focus:border-[#07553B] dark:focus:border-[#CED46A] focus:outline-none"
              />
            </div>

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="link-price-input"
                  className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
                >
                  Price (optional)
                </label>
                <input
                  id="link-price-input"
                  type="text"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  maxLength={40}
                  placeholder="e.g. $120"
                  className="w-full min-h-[42px] px-3 py-2 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label
                  htmlFor="link-status-select"
                  className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
                >
                  Status
                </label>
                <select
                  id="link-status-select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ItemStatus)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.emoji} {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-4 py-3 text-xs text-rose-800 dark:text-rose-200"
            >
              {errorMsg}
            </div>
          )}

          {/* Footer Buttons */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[46px] px-5 py-2.5 rounded-2xl text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-warm)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || Boolean(duplicateItem)}
              className="min-h-[46px] px-6 py-2.5 rounded-2xl bg-[#07553B] hover:bg-[#05422D] text-[#FAF8EC] text-sm font-medium inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{editingItem ? 'Save changes' : 'Pin to board'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
