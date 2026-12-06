import React from 'react';
import { Lock, LogIn } from 'lucide-react';

interface AuthGateScreenProps {
  loading: boolean;
  signingIn: boolean;
  accessDeniedEmail: string | null;
  authError: string | null;
  onSignIn: () => void;
  onDismissDenied: () => void;
}

export const AuthGateScreen: React.FC<AuthGateScreenProps> = ({
  loading,
  signingIn,
  accessDeniedEmail,
  authError,
  onSignIn,
  onDismissDenied,
}) => {
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[var(--bg-canvas)] paper-grain">
        <div className="w-14 h-14 rounded-3xl bg-[#07553B] flex items-center justify-center text-[#CED46A] text-2xl animate-pulse shadow-md">
          🌿
        </div>
        <p className="mt-4 text-sm text-[var(--text-secondary)]">
          Opening your scrapbook...
        </p>
      </div>
    );
  }

  if (accessDeniedEmail) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--bg-canvas)] paper-grain">
        <div className="max-w-md w-full rounded-[28px] bg-[var(--bg-surface)] p-8 border border-[var(--border-hairline)] shadow-[var(--shadow-card)] text-center">
          <div className="w-16 h-16 rounded-3xl bg-[#F4F1DF] dark:bg-[#0B402E] mx-auto flex items-center justify-center text-[#07553B] dark:text-[#CED46A] mb-5">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-[var(--text-primary)] mb-2">
            This space is private
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-4">
            <span className="font-medium text-[var(--text-primary)]">{accessDeniedEmail}</span>{' '}
            isn&apos;t on the invite list for this board. Our Little Corner is reserved strictly for two people.
          </p>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed mb-6">
            If this is your app and you haven&apos;t added your Gmail addresses yet, update{' '}
            <code className="px-1.5 py-0.5 rounded bg-[var(--bg-surface-warm)]">src/config/access.ts</code>{' '}
            and{' '}
            <code className="px-1.5 py-0.5 rounded bg-[var(--bg-surface-warm)]">firestore.rules</code>.
          </p>
          <button
            type="button"
            onClick={() => {
              onDismissDenied();
              onSignIn();
            }}
            className="w-full py-3.5 px-5 rounded-2xl bg-[#07553B] text-[#FAF8EC] text-sm font-medium hover:bg-[#05422D] transition-colors min-h-[48px]"
          >
            Try a different Google account
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--bg-canvas)] paper-grain">
      <div className="max-w-md w-full rounded-[28px] bg-[var(--bg-surface)] overflow-hidden border border-[var(--border-hairline)] shadow-[var(--shadow-card)]">
        <div className="aspect-[4/3] w-full overflow-hidden bg-[var(--bg-surface-warm)]">
          <img
            src="/src/assets/images/scrapbook_welcome_1796582240029.jpg"
            alt="An open green and cream scrapbook with pressed leaves"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-8 text-center">
          <h1 className="font-display text-3xl font-semibold text-[var(--text-primary)] tracking-tight mb-2">
            Our Little Corner
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-7">
            A quiet shared scrapbook for the places, dates, and little things we dream up together.
          </p>

          {authError && (
            <div
              role="alert"
              className="mb-5 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-4 py-3 text-xs text-rose-800 dark:text-rose-200 text-left"
            >
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={onSignIn}
            disabled={signingIn}
            className="w-full flex items-center justify-center gap-3 py-3.5 px-6 rounded-2xl bg-[#07553B] text-[#FAF8EC] text-sm font-medium hover:bg-[#05422D] active:scale-[0.99] transition-all disabled:opacity-60 min-h-[48px] shadow-sm cursor-pointer"
          >
            <LogIn className="w-4 h-4 text-[#CED46A]" />
            <span>{signingIn ? 'Signing in...' : 'Continue with Google'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
