import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Heart,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import { CATEGORY_MAP } from '../config/categories';
import { isSafeHttpUrl } from '../services/urlUtils';
import { ItemStatus, SavedItem } from '../types/board';
import { ThumbnailImage } from './ThumbnailImage';

interface LinkCardProps {
  item: SavedItem;
  currentUid: string;
  index?: number;
  showCategoryLabel?: boolean;
  onOpenDetail: (item: SavedItem) => void;
  onToggleHeart: (item: SavedItem) => void;
  onCycleStatus: (item: SavedItem, nextStatus: ItemStatus) => void;
  onTagClick?: (tag: string) => void;
}

function formatShortDate(date: Date | null): string {
  if (!date) return 'Just now';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

function nextStatusFor(status: ItemStatus): ItemStatus {
  if (status === 'dreaming') return 'planning';
  if (status === 'planning') return 'done';
  return 'dreaming';
}

export const LinkCard: React.FC<LinkCardProps> = React.memo(
  ({
    item,
    currentUid,
    index = 0,
    showCategoryLabel = false,
    onOpenDetail,
    onToggleHeart,
    onCycleStatus,
    onTagClick,
  }) => {
    const [heartPop, setHeartPop] = useState(false);

    const heartCount = Object.values(item.hearts || {}).filter(Boolean).length;
    const isHeartedByMe = Boolean(item.hearts?.[currentUid]);
    const bothLoveIt = heartCount >= 2;
    const cat = CATEGORY_MAP[item.category];
    const creatorInitial = (item.createdByName || 'P').charAt(0).toUpperCase();

    const handleHeart = (e: React.MouseEvent) => {
      e.stopPropagation();
      setHeartPop(true);
      window.setTimeout(() => setHeartPop(false), 350);
      onToggleHeart(item);
    };

    const handleStatus = (e: React.MouseEvent) => {
      e.stopPropagation();
      onCycleStatus(item, nextStatusFor(item.status));
    };

    const tiltClass = index % 2 === 1 ? 'scrapbook-card-alt' : '';

    return (
      <article
        onClick={() => onOpenDetail(item)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenDetail(item);
          }
        }}
        className={`scrapbook-card ${tiltClass} group relative break-inside-avoid mb-4 rounded-[22px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#07553B] dark:focus-visible:ring-[#CED46A]`}
      >
        {/* Visual Thumbnail */}
        <div className="relative">
          <ThumbnailImage
            url={item.url}
            thumbnailBase64={item.thumbnailBase64}
            thumbnailUrl={item.thumbnailUrl}
            favicon={item.favicon}
            domain={item.domain}
            title={item.title}
            category={item.category}
            className="w-full"
          />

          {/* Subtle status marker on image corner */}
          {item.status !== 'dreaming' && (
            <div className="absolute top-2.5 left-2.5 flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-medium bg-[#FAF8EC]/95 dark:bg-[#042419]/90 text-[#053323] dark:text-[#CED46A] shadow-sm border border-[#07553B]/10">
              {item.status === 'done' ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#07553B] dark:text-[#CED46A]" />
                  <span>Done</span>
                </>
              ) : (
                <>
                  <Clock className="w-3.5 h-3.5 text-[#07553B] dark:text-[#CED46A]" />
                  <span>Planning</span>
                </>
              )}
            </div>
          )}

          {/* External Link Quick Open */}
          {isSafeHttpUrl(item.url) && (
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              aria-label={`Open ${item.title} in a new tab`}
              className="absolute top-2 right-2 w-10 h-10 rounded-xl bg-[#FAF8EC]/90 dark:bg-[#042419]/85 text-[#07553B] dark:text-[#CED46A] flex items-center justify-center opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity shadow-sm hover:scale-105"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>

        {/* Card Body */}
        <div className="p-3.5 sm:p-4">
          {showCategoryLabel && (
            <div className="text-[11px] font-medium text-[var(--text-muted)] mb-1 flex items-center gap-1.5">
              <span aria-hidden="true">{cat.emoji}</span>
              <span>{cat.shortLabel}</span>
            </div>
          )}

          <h3 className="font-display text-[15px] sm:text-base font-semibold leading-snug text-[var(--text-primary)] line-clamp-2">
            {item.title}
          </h3>

          {/* Clean unboxed metadata line */}
          <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[var(--text-muted)]">
            <span className="truncate max-w-[130px] font-medium text-[var(--text-secondary)]">
              {item.siteName || item.domain}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <span
                className="w-4 h-4 rounded-full bg-[#07553B] dark:bg-[#CED46A] text-[#FAF8EC] dark:text-[#042419] text-[10px] font-bold inline-flex items-center justify-center"
                aria-hidden="true"
              >
                {creatorInitial}
              </span>
              <span className="truncate max-w-[70px]">{item.createdByName}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{formatShortDate(item.createdAt)}</span>
            {item.price && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#07553B] dark:text-[#CED46A] tabular-nums">
                  {item.price}
                </span>
              </>
            )}
          </div>

          {/* Personal Note */}
          {item.note && (
            <p className="mt-2.5 text-xs sm:text-[13px] leading-relaxed text-[var(--text-secondary)] bg-[var(--bg-surface-warm)] rounded-xl px-3 py-2 line-clamp-3">
              “{item.note}”
            </p>
          )}

          {/* Unboxed Hashtag Metadata */}
          {item.tags.length > 0 && (
            <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--text-muted)]">
              {item.tags.slice(0, 4).map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={(e) => {
                    if (onTagClick) {
                      e.stopPropagation();
                      onTagClick(tag);
                    }
                  }}
                  className="hover:text-[#07553B] dark:hover:text-[#CED46A] transition-colors text-left"
                >
                  #{tag}
                </button>
              ))}
            </div>
          )}

          {/* Single-line latest comment preview */}
          {item.lastCommentText && (
            <div className="mt-2.5 pt-2 border-t border-[var(--border-hairline)] flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
              <MessageCircle className="w-3.5 h-3.5 shrink-0 text-[#07553B]/70 dark:text-[#CED46A]/80" />
              <p className="truncate">
                <span className="font-medium text-[var(--text-secondary)]">
                  {item.lastCommentAuthor}:
                </span>{' '}
                {item.lastCommentText}
              </p>
            </div>
          )}

          {/* Card Footer Actions */}
          <div className="mt-3 pt-2.5 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleHeart}
              aria-label={isHeartedByMe ? 'Remove heart' : 'Heart this item'}
              className={`min-h-[40px] px-2.5 -ml-1.5 rounded-xl inline-flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer ${
                bothLoveIt
                  ? 'bg-[#CED46A]/40 dark:bg-[#CED46A]/20 text-[#053323] dark:text-[#CED46A]'
                  : isHeartedByMe
                  ? 'text-[#07553B] dark:text-[#CED46A] hover:bg-[var(--bg-surface-warm)]'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-surface-warm)]'
              }`}
            >
              <Heart
                className={`w-4 h-4 ${heartPop ? 'animate-pop' : ''} ${
                  isHeartedByMe || bothLoveIt
                    ? 'fill-[#07553B] text-[#07553B] dark:fill-[#CED46A] dark:text-[#CED46A]'
                    : ''
                }`}
              />
              {bothLoveIt ? (
                <span className="whitespace-nowrap">Both love it</span>
              ) : (
                <span className="tabular-nums">{heartCount > 0 ? heartCount : 'Love'}</span>
              )}
            </button>

            <button
              type="button"
              onClick={handleStatus}
              title="Tap to advance status"
              className="min-h-[40px] px-2.5 -mr-1.5 rounded-xl inline-flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-warm)] transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#07553B] dark:text-[#CED46A]" />
              <span className="capitalize">
                {item.status === 'done' ? 'Done' : item.status}
              </span>
            </button>
          </div>
        </div>
      </article>
    );
  }
);
