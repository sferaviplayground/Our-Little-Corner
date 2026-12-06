import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  Download,
  LogOut,
  Moon,
  Sun,
} from 'lucide-react';
import { ALLOWED_EMAIL_1, ALLOWED_EMAIL_2 } from '../config/access';
import { CoupleSettings, SavedItem } from '../types/board';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsViewProps {
  coupleSettings: CoupleSettings;
  userEmail: string;
  items: SavedItem[];
  onSaveSettings: (next: CoupleSettings) => Promise<void>;
  onSignOut: () => Promise<void>;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  coupleSettings,
  userEmail,
  items,
  onSaveSettings,
  onSignOut,
}) => {
  const [partner1Name, setPartner1Name] = useState(coupleSettings.partner1Name);
  const [partner2Name, setPartner2Name] = useState(coupleSettings.partner2Name);
  const [startDate, setStartDate] = useState(
    coupleSettings.relationshipStartDate
  );
  const [theme, setTheme] = useState<'light' | 'dark'>(coupleSettings.theme);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [copiedBookmarklet, setCopiedBookmarklet] = useState(false);

  useEffect(() => {
    setPartner1Name(coupleSettings.partner1Name);
    setPartner2Name(coupleSettings.partner2Name);
    setStartDate(coupleSettings.relationshipStartDate);
    setTheme(coupleSettings.theme);
  }, [coupleSettings]);

  const originUrl =
    typeof window !== 'undefined' ? window.location.origin : '';
  const bookmarkletCode = `javascript:(function(){window.open('${originUrl}/?addUrl='+encodeURIComponent(location.href),'_blank');})();`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedSuccess(false);
    try {
      await onSaveSettings({
        ...coupleSettings,
        partner1Name: partner1Name.trim() || coupleSettings.partner1Name,
        partner2Name: partner2Name.trim() || coupleSettings.partner2Name,
        relationshipStartDate: startDate,
        theme,
      });
      setSavedSuccess(true);
      window.setTimeout(() => setSavedSuccess(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  const handleExportJson = () => {
    const backup = {
      exportedAt: new Date().toISOString(),
      coupleSettings,
      items: items.map((item) => ({
        ...item,
        createdAt: item.createdAt?.toISOString() || null,
        updatedAt: item.updatedAt?.toISOString() || null,
      })),
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `our-little-corner-backup-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyBookmarklet = async () => {
    try {
      await navigator.clipboard.writeText(bookmarkletCode);
      setCopiedBookmarklet(true);
      window.setTimeout(() => setCopiedBookmarklet(false), 2200);
    } catch {
      // clipboard blocked
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <header>
        <h1 className="font-display text-3xl font-semibold text-[var(--text-primary)]">
          Our Settings
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Personalize your names, anniversary counter, theme, and backups.
        </p>
      </header>

      {/* Couple Details Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-[26px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 space-y-5 shadow-[var(--shadow-card)]"
      >
        <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
          Header &amp; Milestone
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="p1-name"
              className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
            >
              Partner 1 name
            </label>
            <input
              id="p1-name"
              type="text"
              value={partner1Name}
              onChange={(e) => setPartner1Name(e.target.value)}
              maxLength={60}
              required
              className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[var(--bg-surface-warm)] text-sm text-[var(--text-primary)] border border-transparent focus:border-[#07553B] dark:focus:border-[#CED46A] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="p2-name"
              className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
            >
              Partner 2 name
            </label>
            <input
              id="p2-name"
              type="text"
              value={partner2Name}
              onChange={(e) => setPartner2Name(e.target.value)}
              maxLength={60}
              required
              className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[var(--bg-surface-warm)] text-sm text-[var(--text-primary)] border border-transparent focus:border-[#07553B] dark:focus:border-[#CED46A] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="start-date"
              className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
            >
              Start date (for days together)
            </label>
            <input
              id="start-date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
              className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[var(--bg-surface-warm)] text-sm text-[var(--text-primary)] border border-transparent focus:border-[#07553B] dark:focus:border-[#CED46A] focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Color mood
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`min-h-[44px] px-3 rounded-2xl border text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                  theme === 'light'
                    ? 'bg-[#07553B] text-[#FAF8EC] border-[#07553B]'
                    : 'bg-[var(--bg-surface-warm)] text-[var(--text-secondary)] border-transparent'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>Cream</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`min-h-[44px] px-3 rounded-2xl border text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-[#CED46A] text-[#042419] border-[#CED46A]'
                    : 'bg-[var(--bg-surface-warm)] text-[var(--text-secondary)] border-transparent'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span>Forest</span>
              </button>
            </div>
          </div>
        </div>

        <div className="pt-1 flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#07553B] hover:bg-[#05422D] text-[#FAF8EC] text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
          >
            {savedSuccess && <Check className="w-4 h-4 text-[#CED46A]" />}
            <span>
              {saving ? 'Saving...' : savedSuccess ? 'Saved!' : 'Save settings'}
            </span>
          </button>
        </div>
      </form>

      {/* Phone Install & Quick-Save Bookmarklet */}
      <section className="rounded-[26px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 space-y-5 shadow-[var(--shadow-card)]">
        <div>
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)] mb-1">
            Use it like an app
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mb-4">
            Install Our Little Corner on your phone to share links straight from your browser&apos;s share sheet.
          </p>
          <PWAInstallButton />
        </div>

        <div className="pt-4 border-t border-[var(--border-hairline)]">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2 mb-1">
            <Bookmark className="w-4 h-4 text-[#07553B] dark:text-[#CED46A]" />
            <span>Desktop quick-pin bookmarklet</span>
          </h3>
          <p className="text-xs text-[var(--text-secondary)] mb-3">
            Drag this button onto your bookmarks bar, or copy the code into a new bookmark to pin any open webpage in one click.
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={bookmarkletCode}
              onClick={(e) => e.preventDefault()}
              className="min-h-[42px] px-4 py-2 rounded-2xl bg-[#CED46A] text-[#053323] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              📌 Pin to Our Corner
            </a>
            <button
              type="button"
              onClick={handleCopyBookmarklet}
              className="min-h-[42px] px-4 py-2 rounded-2xl bg-[var(--bg-surface-warm)] border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>
                {copiedBookmarklet ? 'Copied!' : 'Copy bookmarklet code'}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Backup & Account */}
      <section className="rounded-[26px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 space-y-4 shadow-[var(--shadow-card)]">
        <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
          Backup &amp; Access
        </h2>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-[var(--text-primary)]">
              Export all saved links
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              Download a JSON backup of all {items.length} pins and settings.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportJson}
            className="min-h-[44px] px-4 py-2 rounded-2xl bg-[var(--bg-surface-warm)] border border-[var(--border-hairline)] text-sm font-medium text-[var(--text-primary)] inline-flex items-center gap-2 hover:bg-[#CED46A]/30 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#07553B] dark:text-[#CED46A]" />
            <span>Export JSON</span>
          </button>
        </div>

        <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[var(--text-muted)]">
            Signed in as{' '}
            <span className="font-medium text-[var(--text-primary)]">
              {userEmail}
            </span>
            <div className="mt-0.5">
              Allowed accounts: {ALLOWED_EMAIL_1} · {ALLOWED_EMAIL_2}
            </div>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            className="min-h-[44px] px-4 py-2 rounded-2xl border border-[var(--border-hairline)] text-sm font-medium text-[var(--text-secondary)] hover:text-rose-700 dark:hover:text-rose-300 inline-flex items-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign out</span>
          </button>
        </div>
      </section>
    </div>
  );
};
