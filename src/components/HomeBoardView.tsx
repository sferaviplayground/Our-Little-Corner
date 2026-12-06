import React, { useMemo } from 'react';
import { Dice5, Heart, Search, Sparkles, X } from 'lucide-react';
import { CATEGORIES } from '../config/categories';
import {
  CategoryId,
  CoupleSettings,
  ItemStatus,
  SavedItem,
} from '../types/board';
import { DoodleAccent } from './DoodleAccent';
import { LinkCard } from './LinkCard';
import { ThumbnailImage } from './ThumbnailImage';

interface HomeBoardViewProps {
  items: SavedItem[];
  loading: boolean;
  coupleSettings: CoupleSettings;
  currentUid: string;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  onSelectCategory: (cat: CategoryId) => void;
  onOpenDetail: (item: SavedItem) => void;
  onToggleHeart: (item: SavedItem) => void;
  onCycleStatus: (item: SavedItem, status: ItemStatus) => void;
  onOpenRandomPicker: (mode: 'any' | 'datenight') => void;
  onOpenAdd: (defaultCat?: CategoryId) => void;
}

function calculateDaysTogether(startDateStr: string): number {
  const parts = startDateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return 1;
  const [year, month, day] = parts;
  const startUtc = Date.UTC(year, month - 1, day);
  const now = new Date();
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.floor((todayUtc - startUtc) / (1000 * 60 * 60 * 24));
  return Math.max(1, diffDays + 1);
}

export const HomeBoardView: React.FC<HomeBoardViewProps> = ({
  items,
  loading,
  coupleSettings,
  currentUid,
  searchQuery,
  onSearchChange,
  searchInputRef,
  onSelectCategory,
  onOpenDetail,
  onToggleHeart,
  onCycleStatus,
  onOpenRandomPicker,
  onOpenAdd,
}) => {
  const daysTogether = useMemo(
    () => calculateDaysTogether(coupleSettings.relationshipStartDate),
    [coupleSettings.relationshipStartDate]
  );

  const recentItems = useMemo(() => items.slice(0, 10), [items]);

  const categoryCounts = useMemo(() => {
    const map: Record<CategoryId, SavedItem[]> = {
      wedding: [],
      dates: [],
      places: [],
      items: [],
      homes: [],
    };
    items.forEach((item) => {
      if (map[item.category]) {
        map[item.category].push(item);
      }
    });
    return map;
  }, [items]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return items.filter((item) => {
      const haystack = [
        item.title,
        item.note,
        item.domain,
        item.siteName || '',
        item.description || '',
        ...item.tags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [items, searchQuery]);

  const isSearching = searchQuery.trim().length > 0;

  return (
    <div className="space-y-8">
      {/* Friendly Couple Scrapbook Header */}
      <section className="rounded-[28px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 sm:p-8 shadow-[var(--shadow-card)]">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-muted)] mb-2">
              <Heart className="w-3.5 h-3.5 fill-[#CED46A] text-[#07553B] dark:text-[#CED46A]" />
              <span className="tabular-nums">
                {daysTogether.toLocaleString()} days together
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{items.length} saved pins</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] tracking-tight">
              {coupleSettings.partner1Name} &amp; {coupleSettings.partner2Name}&apos;s Little Corner
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)] max-w-xl leading-relaxed">
              Every cozy dinner, getaway spot, home detail, and future wish tucked in one shared place.
            </p>
          </div>

          {/* Playful Random Pick & Date Night Picker Actions */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onOpenRandomPicker('any')}
              disabled={items.length === 0}
              className="min-h-[46px] px-4 py-2.5 rounded-2xl bg-[var(--bg-surface-warm)] hover:bg-[#CED46A]/45 dark:hover:bg-[#134E3A] text-[var(--text-primary)] text-sm font-medium inline-flex items-center gap-2 border border-[var(--border-hairline)] transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              <Dice5 className="w-4 h-4 text-[#07553B] dark:text-[#CED46A]" />
              <span>Random pick</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenRandomPicker('datenight')}
              disabled={categoryCounts.dates.length === 0}
              className="min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#CED46A] hover:bg-[#c3ca59] text-[#053323] text-sm font-semibold inline-flex items-center gap-2 transition-colors disabled:opacity-50 shadow-sm cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" />
              <span>Date night picker</span>
            </button>
          </div>
        </div>

        {/* Global Search Bar */}
        <div className="mt-6 relative">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search across all boards by title, note, #tag, or website... (Press /)"
            aria-label="Search all saved links"
            className="w-full min-h-[48px] pl-11 pr-11 py-3 rounded-2xl bg-[var(--bg-surface-warm)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-transparent focus:border-[#07553B] dark:focus:border-[#CED46A] focus:outline-none transition-colors"
          />
          {isSearching && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </section>

      {/* Search Results View */}
      {isSearching ? (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
              Matches for “{searchQuery}” ({searchResults.length})
            </h2>
          </div>

          {searchResults.length === 0 ? (
            <div className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-8 text-center">
              <p className="text-sm text-[var(--text-secondary)]">
                Nothing matched “{searchQuery}” across your boards yet.
              </p>
            </div>
          ) : (
            <div className="columns-2 md:columns-3 xl:columns-4 gap-4">
              {searchResults.map((item, idx) => (
                <LinkCard
                  key={item.id}
                  item={item}
                  index={idx}
                  currentUid={currentUid}
                  showCategoryLabel
                  onOpenDetail={onOpenDetail}
                  onToggleHeart={onToggleHeart}
                  onCycleStatus={onCycleStatus}
                  onTagClick={(tag) => onSearchChange(tag)}
                />
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          {/* Recently Added Strip */}
          {loading ? (
            <section>
              <div className="h-6 w-40 rounded-lg bg-[var(--bg-surface-warm)] animate-pulse mb-4" />
              <div className="flex gap-4 overflow-hidden">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="w-56 h-44 shrink-0 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] animate-pulse"
                  />
                ))}
              </div>
            </section>
          ) : recentItems.length > 0 ? (
            <section>
              <div className="flex items-center justify-between mb-3.5">
                <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                  Recently pinned
                </h2>
                <span className="text-xs text-[var(--text-muted)]">
                  Where should we go this weekend?
                </span>
              </div>

              <div className="flex gap-3.5 overflow-x-auto no-scrollbar pb-2 -mx-1 px-1">
                {recentItems.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenDetail(item)}
                    className={`scrapbook-card ${
                      idx % 2 === 1 ? 'scrapbook-card-alt' : ''
                    } w-52 sm:w-56 shrink-0 text-left rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] overflow-hidden cursor-pointer`}
                  >
                    <ThumbnailImage
                      url={item.url}
                      thumbnailBase64={item.thumbnailBase64}
                      thumbnailUrl={item.thumbnailUrl}
                      favicon={item.favicon}
                      domain={item.domain}
                      title={item.title}
                      category={item.category}
                      aspectClass="aspect-[16/10]"
                    />
                    <div className="p-3">
                      <p className="font-medium text-xs sm:text-sm text-[var(--text-primary)] line-clamp-1">
                        {item.title}
                      </p>
                      <p className="mt-1 text-[11px] text-[var(--text-muted)] truncate">
                        {item.createdByName} · {item.siteName || item.domain}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          ) : (
            <section className="rounded-[28px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 sm:p-8 flex flex-col md:flex-row items-center gap-6">
              <img
                src="/src/assets/images/scrapbook_welcome_1796582240029.jpg"
                alt="Empty scrapbook ready for your first link"
                className="w-full md:w-64 aspect-[4/3] object-cover rounded-2xl"
              />
              <div className="text-center md:text-left">
                <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
                  Your shared scrapbook is ready
                </h2>
                <p className="mt-2 text-sm text-[var(--text-secondary)] max-w-md leading-relaxed">
                  Nothing pinned yet — paste your first dreamy wedding venue, cozy date spot, or wishlist find together.
                </p>
                <button
                  type="button"
                  onClick={() => onOpenAdd('dates')}
                  className="mt-5 min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#07553B] text-[#FAF8EC] text-sm font-medium hover:bg-[#05422D] transition-colors cursor-pointer"
                >
                  Save your first link
                </button>
              </div>
            </section>
          )}

          {/* Five Colorful Scrapbook Category Tiles */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                Our 5 Boards
              </h2>
              <span className="text-xs text-[var(--text-muted)]">
                Tap a board to browse pins
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {CATEGORIES.map((cat, idx) => {
                const catItems = categoryCounts[cat.id];
                const previewItems = catItems.slice(0, 3);
                const tilt = idx % 2 === 1 ? 'scrapbook-card-alt' : '';

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onSelectCategory(cat.id)}
                    className={`scrapbook-card ${tilt} ${cat.tileBg} ${cat.tileBgDark} border ${cat.tileBorder} rounded-[26px] p-5 sm:p-6 text-left flex flex-col justify-between min-h-[240px] cursor-pointer relative overflow-hidden`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <span
                          className="w-12 h-12 rounded-2xl bg-[#FAF8EC]/85 dark:bg-[#042419]/75 flex items-center justify-center text-2xl shadow-sm"
                          aria-hidden="true"
                        >
                          {cat.emoji}
                        </span>
                        <DoodleAccent variant={cat.doodleVariant} />
                      </div>

                      <h3 className="mt-4 font-display text-xl font-semibold text-[var(--text-primary)] leading-snug">
                        {cat.label}
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                        {cat.subtitle}
                      </p>
                    </div>

                    {/* Stacked Preview of 3 Most Recent Thumbnails Peeking Out */}
                    <div className="mt-5 pt-4 border-t border-[#07553B]/10 dark:border-[#CED46A]/15 flex items-end justify-between gap-3">
                      <span className="text-xs font-semibold text-[#07553B] dark:text-[#CED46A] tabular-nums">
                        {catItems.length}{' '}
                        {catItems.length === 1 ? 'saved pin' : 'saved pins'}
                      </span>

                      <div className="flex items-center -space-x-3 pr-1">
                        {previewItems.length > 0 ? (
                          previewItems.map((preview, pIdx) => (
                            <div
                              key={preview.id}
                              style={{
                                transform: `rotate(${
                                  pIdx === 0 ? '-6deg' : pIdx === 1 ? '3deg' : '8deg'
                                })`,
                              }}
                              className="w-12 h-12 rounded-xl overflow-hidden border-2 border-[#FAF8EC] dark:border-[#042419] shadow-sm bg-[var(--bg-surface)]"
                            >
                              <ThumbnailImage
                                url={preview.url}
                                thumbnailBase64={preview.thumbnailBase64}
                                thumbnailUrl={preview.thumbnailUrl}
                                favicon={preview.favicon}
                                domain={preview.domain}
                                title={preview.title}
                                category={cat.id}
                                aspectClass="w-full h-full"
                              />
                            </div>
                          ))
                        ) : (
                          <div className="w-12 h-12 rounded-xl overflow-hidden border-2 border-[#FAF8EC] dark:border-[#042419] shadow-sm opacity-85">
                            <img
                              src={cat.fallbackImage}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
};
