import React from 'react';
import { ArrowRight, CheckCircle2, Circle } from 'lucide-react';
import { CurriculumStep, StepState, TutorLevel } from '../types';

interface CurriculumViewProps {
  language: string;
  level: TutorLevel;
  trackTitle: string;
  curriculum: CurriculumStep[];
  currentStepNumber: number;
  stepsByNumber: Record<number, StepState>;
  onSelectStep: (stepNumber: number) => void;
}

export const CurriculumView: React.FC<CurriculumViewProps> = ({
  language,
  level,
  trackTitle,
  curriculum,
  currentStepNumber,
  stepsByNumber,
  onSelectStep,
}) => {
  const completedCount = curriculum.filter(
    (step) => stepsByNumber[step.stepNumber]?.passed
  ).length;

  return (
    <main className="max-w-[1100px] mx-auto px-6 py-10 space-y-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
            {language} · {level} · {completedCount} of {curriculum.length} Completed
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
            {trackTitle}
          </h1>
        </div>
        <div className="text-sm font-mono tabular-nums text-slate-600 dark:text-slate-400">
          Progress: {Math.round((completedCount / Math.max(curriculum.length, 1)) * 100)}%
        </div>
      </div>

      <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden">
        {curriculum.map((step) => {
          const state = stepsByNumber[step.stepNumber];
          const isCurrent = step.stepNumber === currentStepNumber;
          const isPassed = Boolean(state?.passed);

          return (
            <button
              key={step.stepNumber}
              type="button"
              onClick={() => onSelectStep(step.stepNumber)}
              className={`w-full text-left px-6 py-5 flex items-center justify-between gap-6 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-600 ${
                isCurrent ? 'bg-sky-50/50 dark:bg-sky-950/25' : ''
              }`}
            >
              <div className="flex items-start gap-4 min-w-0">
                <div className="mt-0.5 shrink-0">
                  {isPassed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Circle
                      className={`w-5 h-5 ${
                        isCurrent
                          ? 'text-sky-600 dark:text-sky-400'
                          : 'text-slate-300 dark:text-slate-700'
                      }`}
                    />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
                    <span className="font-mono tabular-nums">
                      Lesson {String(step.stepNumber).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{step.phase}</span>
                    {isPassed && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                          Completed
                        </span>
                      </>
                    )}
                    {isCurrent && !isPassed && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-sky-700 dark:text-sky-400 font-medium">
                          Current Step
                        </span>
                      </>
                    )}
                  </div>
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                    {step.title}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    {step.summary}
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400 shrink-0 whitespace-nowrap">
                {isCurrent ? 'Resume' : state?.lesson ? 'Open' : 'Start'}
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          );
        })}
      </div>
    </main>
  );
};
