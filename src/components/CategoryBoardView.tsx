import React, { useMemo, useState } from 'react';
import { ArrowDownUp, Plus } from 'lucide-react';
import { CATEGORY_MAP, STATUS_OPTIONS } from '../config/categories';
import {
  CategoryId,
  ItemStatus,
  SavedItem,
  SortOption,
} from '../types/board';
import { DoodleAccent } from './DoodleAccent';
import { LinkCard } from './LinkCard';

interface CategoryBoardViewProps {
  categoryId: CategoryId;
  items: SavedItem[];
  categoryTags: string[];
  currentUid: string;
  hasMoreItems: boolean;
  onLoadMore: () => void;
  onAddTagToBoard: (categoryId: CategoryId, tag: string) => Promise<void>;
  onOpenDetail: (item: SavedItem) => void;
  onToggleHeart: (item: SavedItem) => void;
  onCycleStatus: (item: SavedItem, status: ItemStatus) => void;
  onOpenAdd: (categoryId: CategoryId) => void;
  onOpenRandomDateNight?: () => void;
}

export const CategoryBoardView: React.FC<CategoryBoardViewProps> = ({
  categoryId,
  items,
  categoryTags,
  currentUid,
  hasMoreItems,
  onLoadMore,
  onAddTagToBoard,
  onOpenDetail,
  onToggleHeart,
  onCycleStatus,
  onOpenAdd,
  onOpenRandomDateNight,
}) => {
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<ItemStatus | 'all'>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [addingTag, setAddingTag] = useState(false);
  const [newTagInput, setNewTagInput] = useState('');

  const cat = CATEGORY_MAP[categoryId];

  const categoryItems = useMemo(
    () => items.filter((item) => item.category === categoryId),
    [items, categoryId]
  );

  // Merge configured board tags with any tags already on saved items
  const allBoardTags = useMemo(() => {
    const set = new Set<string>(categoryTags);
    categoryItems.forEach((item) => {
      item.tags.forEach((t) => set.add(t));
    });
    return Array.from(set);
  }, [categoryTags, categoryItems]);

  const filteredAndSorted = useMemo(() => {
    let result = categoryItems;

    if (selectedTag !== 'all') {
      result = result.filter((item) => item.tags.includes(selectedTag));
    }

    if (selectedStatus !== 'all') {
      result = result.filter((item) => item.status === selectedStatus);
    }

    const sorted = [...result];
    sorted.sort((a, b) => {
      if (sortBy === 'oldest') {
        return (a.createdAt?.getTime() || 0) - (b.createdAt?.getTime() || 0);
      }
      if (sortBy === 'loved') {
        const heartsA = Object.values(a.hearts || {}).filter(Boolean).length;
        const heartsB = Object.values(b.hearts || {}).filter(Boolean).length;
        if (heartsB !== heartsA) return heartsB - heartsA;
        return (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0);
      }
      if (sortBy === 'status') {
        const order: Record<ItemStatus, number> = {
          planning: 0,
          dreaming: 1,
          done: 2,
        };
        if (order[a.status] !== order[b.status]) {
          return order[a.status] - order[b.status];
        }
      }
      return (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0);
    });

    return sorted;
  }, [categoryItems, selectedTag, selectedStatus, sortBy]);

  const handleCreateTag = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newTagInput.trim().slice(0, 40);
    if (!cleaned) return;
    await onAddTagToBoard(categoryId, cleaned);
    setSelectedTag(cleaned);
    setNewTagInput('');
    setAddingTag(false);
  };

  return (
    <div className="space-y-6">
      {/* Category Header */}
      <header
        className={`${cat.tileBg} ${cat.tileBgDark} border ${cat.tileBorder} rounded-[28px] p-6 sm:p-7`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-3xl" aria-hidden="true">
                {cat.emoji}
              </span>
              <DoodleAccent variant={cat.doodleVariant} />
            </div>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
              {cat.label}
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {cat.subtitle} ·{' '}
              <span className="font-medium tabular-nums">
                {categoryItems.length}{' '}
                {categoryItems.length === 1 ? 'pin' : 'pins'}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {categoryId === 'dates' && onOpenRandomDateNight && categoryItems.length > 0 && (
              <button
                type="button"
                onClick={onOpenRandomDateNight}
                className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#CED46A] text-[#053323] text-sm font-semibold hover:bg-[#c3ca59] transition-colors cursor-pointer"
              >
                Pick tonight&apos;s date
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenAdd(categoryId)}
              className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#07553B] text-[#FAF8EC] text-sm font-medium hover:bg-[#05422D] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#CED46A]" />
              <span>Add to {cat.shortLabel}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Filter & Sort Controls */}
      <section className="space-y-3">
        {/* Sub-tag Filter Buttons */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setSelectedTag('all')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedTag === 'all'
                ? 'bg-[#07553B] text-[#FAF8EC] dark:bg-[#CED46A] dark:text-[#042419]'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-hairline)] hover:bg-[var(--bg-surface-warm)]'
            }`}
          >
            All boards
          </button>

          {allBoardTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() =>
                setSelectedTag((prev) => (prev === tag ? 'all' : tag))
              }
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedTag === tag
                  ? 'bg-[#07553B] text-[#FAF8EC] dark:bg-[#CED46A] dark:text-[#042419]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-hairline)] hover:bg-[var(--bg-surface-warm)]'
              }`}
            >
              {tag}
            </button>
          ))}

          {addingTag ? (
            <form onSubmit={handleCreateTag} className="inline-flex items-center gap-1.5 shrink-0">
              <input
                type="text"
                value={newTagInput}
                onChange={(e) => setNewTagInput(e.target.value)}
                placeholder="Tag name..."
                autoFocus
                maxLength={40}
                className="min-h-[40px] w-32 px-3 rounded-xl text-xs bg-[var(--bg-surface)] border border-[#07553B] dark:border-[#CED46A] text-[var(--text-primary)] focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-[40px] px-3 rounded-xl bg-[#CED46A] text-[#053323] text-xs font-semibold"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => setAddingTag(false)}
                className="min-h-[40px] px-2 text-xs text-[var(--text-muted)]"
              >
                Cancel
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setAddingTag(true)}
              className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-dashed border-[var(--border-hairline)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              + New tag
            </button>
          )}
        </div>

        {/* Status Segmented Filter + Sort */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 rounded-2xl bg-[var(--bg-surface-warm)] border border-[var(--border-hairline)] overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedStatus('all')}
              className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                selectedStatus === 'all'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              All
            </button>
            {STATUS_OPTIONS.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setSelectedStatus(st.id)}
                className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  selectedStatus === st.id
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <ArrowDownUp className="w-3.5 h-3.5 text-[var(--text-muted)]" />
            <label htmlFor="sort-select" className="sr-only">
              Sort saved items
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#07553B]"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="loved">Most loved</option>
              <option value="status">By status</option>
            </select>
          </div>
        </div>
      </section>

      {/* Pinterest-Style Masonry Grid (2 cols mobile, 3 tablet, 4 desktop) */}
      {filteredAndSorted.length === 0 ? (
        <div className="rounded-[28px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-8 text-center max-w-lg mx-auto">
          <img
            src={cat.fallbackImage}
            alt={cat.label}
            className="w-48 aspect-[4/3] object-cover rounded-2xl mx-auto mb-5 shadow-sm"
          />
          <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
            {selectedTag !== 'all' || selectedStatus !== 'all'
              ? 'No pins match these filters'
              : `No ${cat.shortLabel.toLowerCase()} pins yet`}
          </h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
            {selectedTag !== 'all' || selectedStatus !== 'all'
              ? 'Try clearing your filter chips or add a new link with this tag.'
              : cat.emptyMessage}
          </p>
          <button
            type="button"
            onClick={() => {
              if (selectedTag !== 'all' || selectedStatus !== 'all') {
                setSelectedTag('all');
                setSelectedStatus('all');
              } else {
                onOpenAdd(categoryId);
              }
            }}
            className="mt-5 min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#07553B] text-[#FAF8EC] text-sm font-medium hover:bg-[#05422D] transition-colors cursor-pointer"
          >
            {selectedTag !== 'all' || selectedStatus !== 'all'
              ? 'Show all pins'
              : `Pin first ${cat.shortLabel.toLowerCase()} idea`}
          </button>
        </div>
      ) : (
        <>
          <div className="columns-2 md:columns-3 xl:columns-4 gap-4">
            {filteredAndSorted.map((item, idx) => (
              <LinkCard
                key={item.id}
                item={item}
                index={idx}
                currentUid={currentUid}
                onOpenDetail={onOpenDetail}
                onToggleHeart={onToggleHeart}
                onCycleStatus={onCycleStatus}
                onTagClick={(tag) => setSelectedTag(tag)}
              />
            ))}
          </div>

          {hasMoreItems && (
            <div className="pt-4 text-center">
              <button
                type="button"
                onClick={onLoadMore}
                className="min-h-[44px] px-6 py-2.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)] transition-colors cursor-pointer"
              >
                Load older pins
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
