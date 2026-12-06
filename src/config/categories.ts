import { CategoryId, ItemStatus } from '../types/board';

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortLabel: string;
  emoji: string;
  subtitle: string;
  emptyMessage: string;
  tileBg: string;
  tileBgDark: string;
  tileBorder: string;
  accentBg: string;
  accentText: string;
  fallbackImage: string;
  defaultTags: string[];
  doodleVariant: 'vine' | 'spark' | 'wave' | 'star' | 'arch';
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'wedding',
    label: 'Wedding Ideas & Items',
    shortLabel: 'Wedding',
    emoji: '💍',
    subtitle: 'Arches, florals, rings & tiny ceremony magic',
    emptyMessage: 'Nothing here yet — go find something dreamy together.',
    tileBg: 'bg-[#E9EFA8]',
    tileBgDark: 'dark:bg-[#134632]',
    tileBorder: 'border-[#07553B]/15 dark:border-[#CED46A]/25',
    accentBg: 'bg-[#CED46A]',
    accentText: 'text-[#053323]',
    fallbackImage: '/src/assets/images/fallback_wedding_1796582240010.jpg',
    defaultTags: ['Venues', 'Dresses', 'Flowers', 'Music', 'Stationery'],
    doodleVariant: 'vine',
  },
  {
    id: 'dates',
    label: 'Date Ideas',
    shortLabel: 'Dates',
    emoji: '🕯️',
    subtitle: 'Cozy dinners, rainy afternoons & surprise nights',
    emptyMessage: 'No date ideas pinned yet — save a cozy spot for Friday!',
    tileBg: 'bg-[#F5F7DC]',
    tileBgDark: 'dark:bg-[#0D3C2B]',
    tileBorder: 'border-[#07553B]/15 dark:border-[#CED46A]/25',
    accentBg: 'bg-[#07553B]',
    accentText: 'text-[#FAF8EC]',
    fallbackImage: '/src/assets/images/fallback_dates_1796582239905.jpg',
    defaultTags: ['Cozy Night', 'Food & Coffee', 'Outdoors', 'Creative', 'Late Night'],
    doodleVariant: 'spark',
  },
  {
    id: 'places',
    label: 'Places We Want to Visit',
    shortLabel: 'Places',
    emoji: '🧭',
    subtitle: 'Weekend escapes, hidden cafes & faraway towns',
    emptyMessage: 'The map is wide open — drop our next getaway link here.',
    tileBg: 'bg-[#DDE8C6]',
    tileBgDark: 'dark:bg-[#104230]',
    tileBorder: 'border-[#07553B]/15 dark:border-[#CED46A]/25',
    accentBg: 'bg-[#CED46A]',
    accentText: 'text-[#053323]',
    fallbackImage: '/src/assets/images/fallback_places_1796582240627.jpg',
    defaultTags: ['Weekend Trip', 'Abroad', 'Cafes & Bars', 'Nature', 'Museums'],
    doodleVariant: 'wave',
  },
  {
    id: 'items',
    label: 'Items We Like',
    shortLabel: 'Items',
    emoji: '🎁',
    subtitle: 'Thoughtful gifts, little luxuries & shared wishlists',
    emptyMessage: 'Nothing on the wishlist yet — tuck away small treasures here.',
    tileBg: 'bg-[#EFF2C8]',
    tileBgDark: 'dark:bg-[#154A36]',
    tileBorder: 'border-[#07553B]/15 dark:border-[#CED46A]/25',
    accentBg: 'bg-[#07553B]',
    accentText: 'text-[#FAF8EC]',
    fallbackImage: '/src/assets/images/fallback_home_items_1796582240740.jpg',
    defaultTags: ['Gifts', 'Books', 'Kitchen', 'Tech', 'Wardrobe'],
    doodleVariant: 'star',
  },
  {
    id: 'homes',
    label: 'Future Homes & Decorations',
    shortLabel: 'Homes',
    emoji: '🏡',
    subtitle: 'Warm rooms, ceramics, lamps & garden corners',
    emptyMessage: 'Our future nest starts here — save a sunlit room or cozy chair.',
    tileBg: 'bg-[#E2ECD2]',
    tileBgDark: 'dark:bg-[#0B3827]',
    tileBorder: 'border-[#07553B]/15 dark:border-[#CED46A]/25',
    accentBg: 'bg-[#CED46A]',
    accentText: 'text-[#053323]',
    fallbackImage: '/src/assets/images/fallback_home_items_1796582240740.jpg',
    defaultTags: ['Living room', 'Kitchen', 'Bedroom', 'Garden', 'Lighting'],
    doodleVariant: 'arch',
  },
];

export const CATEGORY_MAP: Record<CategoryId, CategoryMeta> = CATEGORIES.reduce(
  (acc, cat) => {
    acc[cat.id] = cat;
    return acc;
  },
  {} as Record<CategoryId, CategoryMeta>
);

export const STATUS_OPTIONS: {
  id: ItemStatus;
  label: string;
  emoji: string;
  description: string;
}[] = [
  { id: 'dreaming', label: 'Dreaming', emoji: '💭', description: 'Saved for someday' },
  { id: 'planning', label: 'Planning', emoji: '📌', description: 'Actively looking into it' },
  { id: 'done', label: 'Done / Booked', emoji: '✨', description: 'We did it or got it!' },
];
