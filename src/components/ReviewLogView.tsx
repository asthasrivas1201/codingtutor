import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { ReviewLogEntry } from '../types';

interface ReviewLogViewProps {
  language: string;
  entries: ReviewLogEntry[];
  onOpenStep: (stepNumber: number) => void;
}

export const ReviewLogView: React.FC<ReviewLogViewProps> = ({
  language,
  entries,
  onOpenStep,
}) => {
  const [filter, setFilter] = useState<'all' | 'passed' | 'revision'>('all');

  const filtered = entries.filter((item) => {
    if (filter === 'passed') return item.review.passed;
    if (filter === 'revision') return !item.review.passed;
    return true;
  });

  return (
    <main className="max-w-[1100px] mx-auto px-6 py-10 space-y-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
            {language} · Submission Feedback Archive
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
            Code Review Log
          </h1>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
          {(
            [
              { id: 'all', label: 'All Reviews' },
              { id: 'passed', label: 'Passed' },
              { id: 'revision', label: 'Needs Revision' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                filter === tab.id
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-10 text-center space-y-2">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            No code reviews recorded yet
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Submit an exercise in the Workspace to receive feedback on bugs, style, and better ways to write it.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {filtered.map((entry) => (
            <article
              key={entry.id}
              className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono tabular-nums">
                      Lesson {String(entry.stepNumber).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">Attempt {entry.attemptNumber}</span>
                    <span aria-hidden="true">·</span>
                    <span>{new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {entry.lessonTitle}
                  </h2>
                </div>

                <div className="flex items-center gap-4">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                      entry.review.passed
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {entry.review.passed ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <AlertTriangle className="w-4 h-4" />
                    )}
                    {entry.review.passed ? 'Passed' : 'Needs Revision'}
                  </span>

                  <button
                    type="button"
                    onClick={() => onOpenStep(entry.stepNumber)}
                    className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
                  >
                    Open Lesson
                  </button>
                </div>
              </div>

              <pre className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200 overflow-x-auto">
                <code>{entry.code}</code>
              </pre>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-1">
                <div>
                  <h3 className="font-display text-xs font-semibold text-slate-900 dark:text-slate-100 mb-1">
                    Bugs &amp; Correctness
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {entry.review.bugs}
                  </p>
                </div>
                <div>
                  <h3 className="font-display text-xs font-semibold text-slate-900 dark:text-slate-100 mb-1">
                    Style &amp; Readability
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {entry.review.style}
                  </p>
                </div>
                <div>
                  <h3 className="font-display text-xs font-semibold text-slate-900 dark:text-slate-100 mb-1">
                    Better Ways to Write It
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {entry.review.betterWays}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
};
