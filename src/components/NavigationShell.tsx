import React from 'react';
import { Home, Moon, Plus, Settings, Sun } from 'lucide-react';
import { CATEGORIES } from '../config/categories';
import { CategoryId, CoupleSettings, SavedItem } from '../types/board';

export type ActiveRoute = 'home' | CategoryId | 'settings';

interface NavigationShellProps {
  activeRoute: ActiveRoute;
  onNavigate: (route: ActiveRoute) => void;
  onOpenAdd: () => void;
  coupleSettings: CoupleSettings;
  onToggleTheme: () => void;
  items: SavedItem[];
  children: React.ReactNode;
}

export const NavigationShell: React.FC<NavigationShellProps> = ({
  activeRoute,
  onNavigate,
  onOpenAdd,
  coupleSettings,
  onToggleTheme,
  items,
  children,
}) => {
  const counts = React.useMemo(() => {
    const c: Record<CategoryId, number> = {
      wedding: 0,
      dates: 0,
      places: 0,
      items: 0,
      homes: 0,
    };
    items.forEach((i) => {
      if (c[i.category] !== undefined) c[i.category] += 1;
    });
    return c;
  }, [items]);

  const isDark = coupleSettings.theme === 'dark';

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[var(--bg-canvas)] paper-grain text-[var(--text-primary)]">
      {/* Desktop Slim Side Rail */}
      <aside className="hidden md:flex md:w-64 md:shrink-0 md:flex-col md:sticky md:top-0 md:h-screen border-r border-[var(--border-hairline)] bg-[var(--bg-surface)]/85 backdrop-blur-md p-4 justify-between">
        <div className="space-y-5">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="w-full text-left px-2 py-1 rounded-xl hover:bg-[var(--bg-surface-warm)] transition-colors cursor-pointer"
          >
            <div className="font-display text-xl font-semibold text-[#07553B] dark:text-[#CED46A] tracking-tight">
              Our Little Corner
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-0.5 truncate">
              {coupleSettings.partner1Name} &amp; {coupleSettings.partner2Name}
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenAdd}
            className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#07553B] hover:bg-[#05422D] text-[#FAF8EC] text-sm font-medium flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.99] cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#CED46A]" />
            <span>Add a link</span>
          </button>

          <nav aria-label="Main boards" className="space-y-1">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className={`w-full min-h-[44px] px-3 py-2 rounded-2xl flex items-center justify-between text-sm font-medium transition-colors cursor-pointer ${
                activeRoute === 'home'
                  ? 'bg-[#CED46A]/45 dark:bg-[#134E3A] text-[#053323] dark:text-[#FAF8EC]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-warm)]'
              }`}
            >
              <span className="flex items-center gap-3">
                <Home className="w-4 h-4" />
                <span>Home Board</span>
              </span>
              <span className="text-xs text-[var(--text-muted)] tabular-nums">
                {items.length}
              </span>
            </button>

            <div className="pt-2 pb-1 px-3 text-[11px] font-medium text-[var(--text-muted)]">
              Boards
            </div>

            {CATEGORIES.map((cat) => {
              const active = activeRoute === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onNavigate(cat.id)}
                  className={`w-full min-h-[44px] px-3 py-2 rounded-2xl flex items-center justify-between text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#CED46A]/45 dark:bg-[#134E3A] text-[#053323] dark:text-[#FAF8EC]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-warm)]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <span aria-hidden="true">{cat.emoji}</span>
                    <span className="truncate">{cat.shortLabel}</span>
                  </span>
                  <span className="text-xs text-[var(--text-muted)] tabular-nums">
                    {counts[cat.id]}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Rail Settings & Theme Toggle */}
        <div className="space-y-1 pt-4 border-t border-[var(--border-hairline)]">
          <button
            type="button"
            onClick={onToggleTheme}
            className="w-full min-h-[44px] px-3 py-2 rounded-2xl flex items-center gap-3 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-warm)] transition-colors cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4 text-[#CED46A]" /> : <Moon className="w-4 h-4" />}
            <span>{isDark ? 'Cream daylight' : 'Evening forest'}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className={`w-full min-h-[44px] px-3 py-2 rounded-2xl flex items-center gap-3 text-sm font-medium transition-colors cursor-pointer ${
              activeRoute === 'settings'
                ? 'bg-[#CED46A]/45 dark:bg-[#134E3A] text-[#053323] dark:text-[#FAF8EC]'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-warm)]'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Settings</span>
          </button>
        </div>
      </aside>

      {/* Mobile Compact Top Header (< 52px to stay well under 15% sticky cap) */}
      <header className="md:hidden sticky top-0 z-30 h-13 px-4 flex items-center justify-between bg-[var(--bg-canvas)]/90 backdrop-blur-md border-b border-[var(--border-hairline)]">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-display text-lg font-semibold text-[#07553B] dark:text-[#CED46A] truncate"
        >
          Our Little Corner
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="w-11 h-11 rounded-xl flex items-center justify-center text-[var(--text-secondary)]"
          >
            {isDark ? <Sun className="w-4 h-4 text-[#CED46A]" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            aria-label="Open settings"
            className="w-11 h-11 rounded-xl flex items-center justify-center text-[var(--text-secondary)]"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-10 pt-5 pb-28 md:py-8 max-w-7xl mx-auto w-full">
        {children}
      </main>

      {/* Global Floating "+" Action Button */}
      <button
        type="button"
        onClick={onOpenAdd}
        aria-label="Add a new link"
        title="Add a new link (N)"
        className="md:hidden fixed bottom-20 right-4 z-40 w-14 h-14 rounded-2xl bg-[#07553B] text-[#FAF8EC] shadow-lg flex items-center justify-center active:scale-95 transition-transform border border-[#CED46A]/30"
      >
        <Plus className="w-6 h-6 text-[#CED46A]" />
      </button>

      {/* Mobile Bottom Tab Bar (Home + 5 Categories + Settings) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--bg-surface)]/95 backdrop-blur-md border-t border-[var(--border-hairline)] pb-safe"
      >
        <div className="flex items-center overflow-x-auto no-scrollbar h-16 px-1">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={`min-w-[60px] flex-1 h-14 flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors ${
              activeRoute === 'home'
                ? 'text-[#07553B] dark:text-[#CED46A] font-semibold'
                : 'text-[var(--text-muted)]'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[10px]">Home</span>
          </button>

          {CATEGORIES.map((cat) => {
            const active = activeRoute === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onNavigate(cat.id)}
                className={`min-w-[60px] flex-1 h-14 flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors ${
                  active
                    ? 'text-[#07553B] dark:text-[#CED46A] font-semibold bg-[#CED46A]/20 dark:bg-[#134E3A]/60'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                <span className="text-lg leading-none" aria-hidden="true">
                  {cat.emoji}
                </span>
                <span className="text-[10px] truncate max-w-[54px]">
                  {cat.shortLabel}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className={`min-w-[60px] flex-1 h-14 flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors ${
              activeRoute === 'settings'
                ? 'text-[#07553B] dark:text-[#CED46A] font-semibold'
                : 'text-[var(--text-muted)]'
            }`}
          >
            <Settings className="w-5 h-5" />
            <span className="text-[10px]">Settings</span>
          </button>
        </div>
      </nav>
    </div>
  );
};
