import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = error.message || 'Something went wrong.';
    try {
      const parsed = JSON.parse(error.message);
      if (parsed?.error) {
        if (String(parsed.error).toLowerCase().includes('permission')) {
          readable =
            'Firestore rejected this action due to access rules. Make sure both allowed emails are added to src/config/access.ts and firestore.rules.';
        } else {
          readable = String(parsed.error);
        }
      }
    } catch {
      // plain error message
    }
    return { hasError: true, message: readable };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--bg-canvas)] text-[var(--text-primary)]">
          <div className="max-w-md w-full rounded-3xl bg-[var(--bg-surface)] p-8 border border-[var(--border-hairline)] shadow-lg text-center">
            <div className="text-4xl mb-4" aria-hidden="true">🌿</div>
            <h1 className="font-display text-2xl font-semibold mb-3">
              A little hiccup on the board
            </h1>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-6">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-3 rounded-2xl bg-[#07553B] text-[#FAF8EC] text-sm font-medium hover:bg-[#05422D] transition-colors min-h-[44px]"
            >
              Reload board
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
