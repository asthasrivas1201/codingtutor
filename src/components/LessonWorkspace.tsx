import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  HelpCircle,
  Lightbulb,
  Loader2,
  Moon,
  Send,
  Sun,
} from 'lucide-react';
import { CurriculumStep, StepState, TutorLevel } from '../types';
import { CodeEditor } from './CodeEditor';

interface LessonWorkspaceProps {
  language: string;
  level: TutorLevel;
  trackTitle: string;
  curriculum: CurriculumStep[];
  currentStepNumber: number;
  stepState: StepState;
  isDark: boolean;
  isLessonLoading: boolean;
  isReviewLoading: boolean;
  isHintLoading: boolean;
  isAskLoading: boolean;
  error: string | null;
  onToggleTheme: () => void;
  onSelectStep: (stepNumber: number) => void;
  onCodeChange: (code: string) => void;
  onSubmitCode: () => void;
  onRequestHint: (revealSolution: boolean) => void;
  onAskQuestion: (question: string) => Promise<void>;
  onNextStep: () => void;
}

export const LessonWorkspace: React.FC<LessonWorkspaceProps> = ({
  language,
  level,
  trackTitle,
  curriculum,
  currentStepNumber,
  stepState,
  isDark,
  isLessonLoading,
  isReviewLoading,
  isHintLoading,
  isAskLoading,
  error,
  onToggleTheme,
  onSelectStep,
  onCodeChange,
  onSubmitCode,
  onRequestHint,
  onAskQuestion,
  onNextStep,
}) => {
  const [questionInput, setQuestionInput] = useState('');
  const [copiedExample, setCopiedExample] = useState(false);

  const currentMeta = curriculum.find((s) => s.stepNumber === currentStepNumber);
  const totalSteps = curriculum.length;
  const lesson = stepState.lesson;
  const canUnlockSolution = stepState.hintsUsed > 0 || stepState.failedAttempts >= 2;
  const hasNextStep = currentStepNumber < totalSteps;

  const handleCopyExample = async () => {
    if (!lesson) return;
    try {
      await navigator.clipboard.writeText(lesson.shortExampleCode);
      setCopiedExample(true);
      setTimeout(() => setCopiedExample(false), 1600);
    } catch {
      // Ignore clipboard restriction
    }
  };

  const handleAskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = questionInput.trim();
    if (!trimmed || isAskLoading) return;
    setQuestionInput('');
    await onAskQuestion(trimmed);
  };

  if (isLessonLoading && !lesson) {
    return (
      <main className="max-w-[1440px] mx-auto px-6 py-16">
        <div className="max-w-lg mx-auto text-center space-y-4 py-12 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-8">
          <Loader2 className="w-6 h-6 animate-spin text-sky-600 mx-auto" />
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Preparing Lesson {currentStepNumber}...
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Putting together a plain-English explanation, short code example, and tiny exercise.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-[1440px] mx-auto px-6 py-6 space-y-6">
      {/* Workspace Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
            <span>{language}</span>
            <span aria-hidden="true">·</span>
            <span>{level}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              Step {currentStepNumber} of {totalSteps}
            </span>
            {currentMeta && (
              <>
                <span aria-hidden="true">·</span>
                <span>{currentMeta.phase}</span>
              </>
            )}
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 truncate">
            {lesson?.conceptTitle || currentMeta?.title || trackTitle}
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 p-0.5">
            <button
              type="button"
              disabled={currentStepNumber <= 1 || isLessonLoading}
              onClick={() => onSelectStep(currentStepNumber - 1)}
              aria-label="Previous lesson"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md disabled:opacity-35 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Prev
            </button>
            <span className="px-2.5 text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              {String(currentStepNumber).padStart(2, '0')} / {String(totalSteps).padStart(2, '0')}
            </span>
            <button
              type="button"
              disabled={currentStepNumber >= totalSteps || isLessonLoading}
              onClick={() => onSelectStep(currentStepNumber + 1)}
              aria-label="Next lesson"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md disabled:opacity-35 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            {isDark ? 'Light' : 'Dark'}
          </button>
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

      {/* Two-Column Split Learning Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Zone: Single-Concept Explanation + Tiny Exercise + Q&A */}
        <section
          aria-label="Lesson explanation and exercise"
          className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between space-y-6"
        >
          {lesson && (
            <div className="space-y-6">
              {/* Plain-English Explanation */}
              <div>
                <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">
                  Concept in Plain English
                </h2>
                <p className="text-sm sm:text-[15px] leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line">
                  {lesson.plainEnglishExplanation}
                </p>
              </div>

              {/* Short Code Example */}
              <div className="border-t border-slate-200 dark:border-slate-800 pt-5">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Short Code Example
                  </h2>
                  <button
                    type="button"
                    onClick={handleCopyExample}
                    className="inline-flex items-center gap-1.5 px-2 py-1 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 rounded transition-colors whitespace-nowrap shrink-0"
                  >
                    {copiedExample ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {copiedExample ? 'Copied' : 'Copy'}
                  </button>
                </div>

                <pre className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono text-xs sm:text-[13px] leading-relaxed text-slate-800 dark:text-slate-200 overflow-x-auto">
                  <code>{lesson.shortExampleCode}</code>
                </pre>

                <p className="mt-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {lesson.exampleWalkthrough}
                </p>
              </div>

              {/* Tiny Coding Exercise */}
              <div className="border-t border-slate-200 dark:border-slate-800 pt-5">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Your Tiny Exercise
                  </h2>
                  {stepState.passed && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Completed
                    </span>
                  )}
                </div>
                <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200 font-medium mb-2">
                  {lesson.exercisePrompt}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Expected outcome: {lesson.expectedBehavior}
                </p>
              </div>
            </div>
          )}

          {/* Ask Tutor a Clarifying Question */}
          <div className="border-t border-slate-200 dark:border-slate-800 pt-5 space-y-3">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Ask About This Concept
            </h2>

            {stepState.qaThread.length > 0 && (
              <div className="space-y-3 max-h-52 overflow-y-auto pr-1">
                {stepState.qaThread.map((msg) => (
                  <div
                    key={msg.id}
                    className={`text-xs sm:text-sm leading-relaxed p-3 rounded-lg ${
                      msg.role === 'user'
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 ml-6'
                        : 'bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200/70 dark:border-sky-900/50 text-slate-800 dark:text-slate-200 mr-4'
                    }`}
                  >
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      {msg.role === 'user' ? 'You' : 'Tutor'}
                    </div>
                    <p className="whitespace-pre-line">{msg.text}</p>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleAskSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={questionInput}
                onChange={(e) => setQuestionInput(e.target.value)}
                disabled={isAskLoading || !lesson}
                placeholder="Ask a quick question without spoiling the answer..."
                className="flex-1 min-w-0 px-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
              <button
                type="submit"
                disabled={!questionInput.trim() || isAskLoading || !lesson}
                aria-label="Send question"
                className="inline-flex items-center justify-center px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg disabled:opacity-40 transition-colors shrink-0"
              >
                {isAskLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </form>
          </div>
        </section>

        {/* Right Zone: Code Editor, Hints, Solution Gate, and Structured Review */}
        <section
          aria-label="Code workbench and tutor review"
          className="lg:col-span-7 flex flex-col space-y-5"
        >
          <CodeEditor
            language={language}
            code={stepState.code}
            starterCode={lesson?.starterCode || ''}
            onChange={onCodeChange}
            onSubmitShortcut={onSubmitCode}
            disabled={isReviewLoading || !lesson}
          />

          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onSubmitCode}
                disabled={isReviewLoading || !stepState.code.trim() || !lesson}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
              >
                {isReviewLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Reviewing Code...
                  </>
                ) : (
                  'Submit for Review'
                )}
              </button>

              <button
                type="button"
                onClick={() => onRequestHint(false)}
                disabled={isHintLoading || !lesson}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
              >
                {isHintLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                )}
                Ask for a Hint
              </button>

              {canUnlockSolution && !stepState.revealedSolution && (
                <button
                  type="button"
                  onClick={() => onRequestHint(true)}
                  disabled={isHintLoading || !lesson}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <Eye className="w-4 h-4" />
                  Reveal Solution
                </button>
              )}
            </div>

            <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {!canUnlockSolution ? (
                <span>
                  Solution unlocks after a hint or 2 attempts ({stepState.failedAttempts}/2)
                </span>
              ) : (
                <span>
                  Attempts: {stepState.failedAttempts} · Hints: {stepState.hintsUsed}
                </span>
              )}
            </div>
          </div>

          {/* Hints Panel */}
          {stepState.hints.length > 0 && (
            <div className="bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-900/60 rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-800 dark:text-amber-300">
                <HelpCircle className="w-4 h-4" />
                <span>Tutor Hints</span>
              </div>
              <ol className="space-y-2.5">
                {stepState.hints.map((hint, i) => (
                  <li
                    key={i}
                    className="flex items-baseline gap-2.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
                  >
                    <span className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-400 tabular-nums shrink-0">
                      {i + 1}.
                    </span>
                    <span>{hint}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Revealed Solution Panel */}
          {stepState.revealedSolution && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Reference Solution
                </h3>
                <button
                  type="button"
                  onClick={() => onCodeChange(stepState.revealedSolution!.code)}
                  className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
                >
                  Copy to Editor
                </button>
              </div>
              <pre className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono text-xs sm:text-[13px] leading-relaxed text-slate-800 dark:text-slate-200 overflow-x-auto">
                <code>{stepState.revealedSolution.code}</code>
              </pre>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {stepState.revealedSolution.explanation}
              </p>
            </div>
          )}

          {/* Structured Code Review Feedback */}
          {stepState.latestReview && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  {stepState.latestReview.passed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                  )}
                  <div>
                    <div
                      className={`text-sm font-semibold ${
                        stepState.latestReview.passed
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {stepState.latestReview.passed
                        ? 'Passed · Ready for Next Lesson'
                        : `Needs Revision · Attempt ${stepState.failedAttempts}`}
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300 mt-0.5">
                      {stepState.latestReview.summary}
                    </p>
                  </div>
                </div>

                {stepState.latestReview.passed && hasNextStep && (
                  <button
                    type="button"
                    onClick={onNextStep}
                    disabled={isLessonLoading}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    {isLessonLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Loading...
                      </>
                    ) : (
                      <>
                        Next Lesson
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-5">
                <div>
                  <h3 className="font-display text-xs font-semibold text-slate-900 dark:text-slate-100 mb-1.5">
                    Bugs &amp; Correctness
                  </h3>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {stepState.latestReview.bugs}
                  </p>
                </div>

                <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
                  <h3 className="font-display text-xs font-semibold text-slate-900 dark:text-slate-100 mb-1.5">
                    Style &amp; Readability
                  </h3>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {stepState.latestReview.style}
                  </p>
                </div>

                <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
                  <h3 className="font-display text-xs font-semibold text-slate-900 dark:text-slate-100 mb-1.5">
                    Better Ways to Write It
                  </h3>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {stepState.latestReview.betterWays}
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
};
