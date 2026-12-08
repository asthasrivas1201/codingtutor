import React from 'react';

export type AppView = 'workspace' | 'curriculum' | 'reviews';

interface TopBarProps {
  activeView: AppView;
  hasSession: boolean;
  onNavigate: (view: AppView) => void;
  onResetSession: () => void;
  onNewTrack: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  hasSession,
  onNavigate,
  onResetSession,
  onNewTrack,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm">
      <div className="max-w-[1440px] mx-auto px-6 py-3.5 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('workspace')}
          className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded"
        >
          CodexLab
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          <button
            type="button"
            disabled={!hasSession}
            onClick={() => onNavigate('workspace')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
              activeView === 'workspace' && hasSession
                ? 'border-sky-600 text-slate-900 dark:text-slate-100'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 disabled:opacity-40 disabled:cursor-not-allowed'
            }`}
          >
            Workspace
          </button>
          <button
            type="button"
            disabled={!hasSession}
            onClick={() => onNavigate('curriculum')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
              activeView === 'curriculum' && hasSession
                ? 'border-sky-600 text-slate-900 dark:text-slate-100'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 disabled:opacity-40 disabled:cursor-not-allowed'
            }`}
          >
            Curriculum
          </button>
          <button
            type="button"
            disabled={!hasSession}
            onClick={() => onNavigate('reviews')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
              activeView === 'reviews' && hasSession
                ? 'border-sky-600 text-slate-900 dark:text-slate-100'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 disabled:opacity-40 disabled:cursor-not-allowed'
            }`}
          >
            Review Log
          </button>
          <button
            type="button"
            disabled={!hasSession}
            onClick={onResetSession}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
          >
            Reset Progress
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onNewTrack}
            className="px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
          >
            New Track
          </button>
        </div>
      </div>

      {/* Mobile compact navigation */}
      {hasSession && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 px-6 py-2 flex items-center gap-4 overflow-x-auto text-xs font-medium">
          <button
            type="button"
            onClick={() => onNavigate('workspace')}
            className={`whitespace-nowrap shrink-0 py-1 ${
              activeView === 'workspace'
                ? 'text-sky-600 dark:text-sky-400 font-semibold'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Workspace
          </button>
          <button
            type="button"
            onClick={() => onNavigate('curriculum')}
            className={`whitespace-nowrap shrink-0 py-1 ${
              activeView === 'curriculum'
                ? 'text-sky-600 dark:text-sky-400 font-semibold'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Curriculum
          </button>
          <button
            type="button"
            onClick={() => onNavigate('reviews')}
            className={`whitespace-nowrap shrink-0 py-1 ${
              activeView === 'reviews'
                ? 'text-sky-600 dark:text-sky-400 font-semibold'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Review Log
          </button>
          <button
            type="button"
            onClick={onResetSession}
            className="whitespace-nowrap shrink-0 py-1 text-slate-600 dark:text-slate-400"
          >
            Reset
          </button>
        </div>
      )}
    </header>
  );
};
