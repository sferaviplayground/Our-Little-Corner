import React, { useEffect, useMemo, useState } from 'react';
import { Dice5, ExternalLink, Sparkles, X } from 'lucide-react';
import { CATEGORY_MAP } from '../config/categories';
import { isSafeHttpUrl } from '../services/urlUtils';
import { SavedItem } from '../types/board';
import { ThumbnailImage } from './ThumbnailImage';

interface RandomPickerModalProps {
  isOpen: boolean;
  mode: 'any' | 'datenight';
  items: SavedItem[];
  onClose: () => void;
  onOpenDetail: (item: SavedItem) => void;
  onCelebrate: () => void;
}

export const RandomPickerModal: React.FC<RandomPickerModalProps> = ({
  isOpen,
  mode,
  items,
  onClose,
  onOpenDetail,
  onCelebrate,
}) => {
  const pool = useMemo(() => {
    if (mode === 'datenight') {
      const dreamingDates = items.filter(
        (i) => i.category === 'dates' && i.status === 'dreaming'
      );
      if (dreamingDates.length > 0) return dreamingDates;
      return items.filter((i) => i.category === 'dates');
    }
    return items;
  }, [items, mode]);

  const [picked, setPicked] = useState<SavedItem | null>(null);
  const [spinning, setSpinning] = useState(false);

  const spinPick = () => {
    if (pool.length === 0) return;
    setSpinning(true);
    let ticks = 0;
    const maxTicks = pool.length === 1 ? 1 : 10;

    const interval = window.setInterval(() => {
      ticks += 1;
      const randomIdx = Math.floor(Math.random() * pool.length);
      setPicked(pool[randomIdx]);
      if (ticks >= maxTicks) {
        window.clearInterval(interval);
        setSpinning(false);
        onCelebrate();
      }
    }, 85);
  };

  useEffect(() => {
    if (isOpen && pool.length > 0) {
      spinPick();
    } else if (!isOpen) {
      setPicked(null);
      setSpinning(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, mode]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'datenight' ? 'Date night picker' : 'Random pick'}
    >
      <div className="w-full max-w-md rounded-[28px] bg-[var(--bg-canvas)] border border-[var(--border-hairline)] shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            {mode === 'datenight' ? (
              <Sparkles className="w-5 h-5 text-[#07553B] dark:text-[#CED46A]" />
            ) : (
              <Dice5 className="w-5 h-5 text-[#07553B] dark:text-[#CED46A]" />
            )}
            <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
              {mode === 'datenight' ? 'Tonight’s Date Pick' : 'Where to next?'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close picker"
            className="w-10 h-10 rounded-xl hover:bg-[var(--bg-surface-warm)] flex items-center justify-center text-[var(--text-muted)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {pool.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)] text-center py-8">
              Save a few ideas first and we&apos;ll pick one for you!
            </p>
          ) : picked ? (
            <div
              className={`rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] overflow-hidden transition-transform duration-150 ${
                spinning ? 'scale-[0.98] opacity-85' : 'scale-100 opacity-100'
              }`}
            >
              <ThumbnailImage
                url={picked.url}
                thumbnailBase64={picked.thumbnailBase64}
                thumbnailUrl={picked.thumbnailUrl}
                favicon={picked.favicon}
                domain={picked.domain}
                title={picked.title}
                category={picked.category}
                aspectClass="aspect-[16/10]"
              />
              <div className="p-4">
                <div className="text-xs text-[var(--text-muted)] mb-1">
                  {CATEGORY_MAP[picked.category].emoji}{' '}
                  {CATEGORY_MAP[picked.category].shortLabel} ·{' '}
                  {picked.siteName || picked.domain}
                </div>
                <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                  {picked.title}
                </h3>
                {picked.note && (
                  <p className="mt-2 text-xs text-[var(--text-secondary)] bg-[var(--bg-surface-warm)] rounded-xl p-2.5">
                    “{picked.note}”
                  </p>
                )}
              </div>
            </div>
          ) : null}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={spinPick}
              disabled={spinning || pool.length === 0}
              className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#CED46A] hover:bg-[#c3ca59] text-[#053323] text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <Dice5 className={`w-4 h-4 ${spinning ? 'animate-spin' : ''}`} />
              <span>{spinning ? 'Picking...' : 'Spin again'}</span>
            </button>

            {picked && !spinning && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenDetail(picked);
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-sm font-medium text-[var(--text-primary)] cursor-pointer"
                >
                  Details
                </button>
                {isSafeHttpUrl(picked.url) && (
                  <a
                    href={picked.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#07553B] text-[#FAF8EC] text-sm font-medium inline-flex items-center gap-1.5"
                  >
                    <span>Open</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#CED46A]" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
