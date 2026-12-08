import React, { useState } from 'react';
import { ArrowRight, AlertCircle, Loader2, Moon, Sun } from 'lucide-react';
import { TutorLevel } from '../types';

interface TrackSetupProps {
  initialLanguage?: string;
  initialLevel?: TutorLevel;
  hasExistingSession: boolean;
  isDark: boolean;
  onToggleTheme: () => void;
  onCancel?: () => void;
  onStart: (language: string, level: TutorLevel) => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

const PRESET_LANGUAGES = [
  'Python',
  'Rust',
  'JavaScript',
  'TypeScript',
  'Go',
  'C++',
];

export const TrackSetup: React.FC<TrackSetupProps> = ({
  initialLanguage = 'Python',
  initialLevel = 'Beginner',
  hasExistingSession,
  isDark,
  onToggleTheme,
  onCancel,
  onStart,
  isLoading,
  error,
}) => {
  const [selectedLanguage, setSelectedLanguage] = useState<string>(
    PRESET_LANGUAGES.includes(initialLanguage) ? initialLanguage : 'Custom'
  );
  const [customLanguage, setCustomLanguage] = useState<string>(
    PRESET_LANGUAGES.includes(initialLanguage) ? '' : initialLanguage
  );
  const [level, setLevel] = useState<TutorLevel>(initialLevel);

  const effectiveLanguage =
    selectedLanguage === 'Custom' ? customLanguage.trim() : selectedLanguage;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveLanguage || isLoading) return;
    await onStart(effectiveLanguage, level);
  };

  return (
    <main className="max-w-[1200px] mx-auto px-6 py-10 lg:py-16">
      <div className="flex items-center justify-end mb-6">
        <button
          type="button"
          onClick={onToggleTheme}
          className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors whitespace-nowrap shrink-0"
        >
          {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          {isDark ? 'Light Theme' : 'Dark Theme'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
        {/* Left editorial intro */}
        <div className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-3">
              Step-by-Step Interactive Tutor · Guided Exercises
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-tight mb-5">
              Learn one concept at a time, by writing real code.
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed mb-8">
              Choose your language and skill level. Your tutor builds a structured curriculum from foundational syntax to practical mini-projects, holding back solutions until you ask for a hint or get stuck twice.
            </p>
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-6 space-y-4">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              How Each Lesson Works
            </h2>
            <ol className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
              <li className="flex items-baseline gap-3">
                <span className="font-mono text-xs font-semibold text-sky-600 dark:text-sky-400 tabular-nums">01.</span>
                <span>One focused concept explained in plain English with a short code example.</span>
              </li>
              <li className="flex items-baseline gap-3">
                <span className="font-mono text-xs font-semibold text-sky-600 dark:text-sky-400 tabular-nums">02.</span>
                <span>One tiny coding exercise for you to solve yourself in the workbench.</span>
              </li>
              <li className="flex items-baseline gap-3">
                <span className="font-mono text-xs font-semibold text-sky-600 dark:text-sky-400 tabular-nums">03.</span>
                <span>Solutions stay hidden unless you ask for a hint or get stuck twice.</span>
              </li>
              <li className="flex items-baseline gap-3">
                <span className="font-mono text-xs font-semibold text-sky-600 dark:text-sky-400 tabular-nums">04.</span>
                <span>Every submission is reviewed for bugs, style, and better ways to write it.</span>
              </li>
            </ol>
          </div>
        </div>

        {/* Right setup form */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
          <form onSubmit={handleSubmit} className="space-y-7">
            <div>
              <label className="block text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
                1. Choose a programming language
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {PRESET_LANGUAGES.map((lang) => {
                  const active = selectedLanguage === lang;
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setSelectedLanguage(lang)}
                      className={`px-4 py-2.5 text-sm font-medium rounded-lg border text-left transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                        active
                          ? 'bg-sky-600 text-white border-sky-600'
                          : 'bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      {lang}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedLanguage('Custom')}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                    selectedLanguage === 'Custom'
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  Other Language
                </button>
                {selectedLanguage === 'Custom' && (
                  <input
                    type="text"
                    value={customLanguage}
                    onChange={(e) => setCustomLanguage(e.target.value)}
                    placeholder="e.g., Ruby, Swift, SQL, Kotlin"
                    className="flex-1 px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-600"
                    autoFocus
                  />
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
                2. Select your current level
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(['Beginner', 'Intermediate'] as TutorLevel[]).map((lvl) => {
                  const active = level === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setLevel(lvl)}
                      className={`p-4 rounded-lg border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                        active
                          ? 'border-sky-600 bg-sky-50/70 dark:bg-sky-950/40'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1">
                        {lvl}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {lvl === 'Beginner'
                          ? 'Starts from variables, types, and control flow before building toward small projects.'
                          : 'Covers idiomatic patterns, data structures, error handling, and focused mini-projects.'}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 text-sm text-red-800 dark:text-red-200"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
                <span>{error}</span>
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 dark:border-slate-800">
              {hasExistingSession && onCancel ? (
                <button
                  type="button"
                  onClick={onCancel}
                  disabled={isLoading}
                  className="px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
                >
                  Back to Current Track
                </button>
              ) : (
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Generates a 7-step curriculum and Lesson 1
                </span>
              )}

              <button
                type="submit"
                disabled={!effectiveLanguage || isLoading}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Building Curriculum...
                  </>
                ) : (
                  <>
                    Start Learning {effectiveLanguage || 'Language'}
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
};
