import React, { useState } from 'react';
import { Download, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return (
      <p className="text-xs text-[var(--text-muted)]">
        Installed as an app on this device.
      </p>
    );
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#07553B] hover:bg-[#05422D] text-[#FAF8EC] text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
      >
        <Download className="w-4 h-4 text-[#CED46A]" />
        <span>Install Our Little Corner</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-[var(--bg-surface-warm)] border border-[var(--border-hairline)] text-sm font-medium text-[var(--text-primary)] inline-flex items-center gap-2 cursor-pointer"
        >
          <Smartphone className="w-4 h-4 text-[#07553B] dark:text-[#CED46A]" />
          <span>Add to iPhone Home Screen</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-3xl bg-[var(--bg-surface)] p-6 shadow-xl border border-[var(--border-hairline)]">
              <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                Add to iPhone / iPad
              </h3>
              <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                1. Tap the <strong>Share</strong> icon in Safari&apos;s toolbar.
                <br />
                2. Scroll down and tap <strong>Add to Home Screen</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full min-h-[44px] rounded-2xl bg-[#07553B] text-[#FAF8EC] text-sm font-medium"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <p className="text-xs text-[var(--text-muted)]">
      Open this page in Chrome or Safari on your phone and choose &ldquo;Add to Home Screen&rdquo; to install it like a native app.
    </p>
  );
};
