import { useEffect, useState } from 'react';
import { AppView, TopBar } from './components/TopBar';
import { TrackSetup } from './components/TrackSetup';
import { LessonWorkspace } from './components/LessonWorkspace';
import { CurriculumView } from './components/CurriculumView';
import { ReviewLogView } from './components/ReviewLogView';
import {
  CodeReviewResult,
  CurriculumStep,
  HintResult,
  LessonContent,
  StepState,
  TutorLevel,
  TutorSession,
} from './types';

const SESSION_STORAGE_KEY = 'codexlab_tutor_session_v1';
const THEME_STORAGE_KEY = 'codexlab_theme_v1';

function createEmptyStepState(lesson: LessonContent | null = null): StepState {
  return {
    lesson,
    code: lesson?.starterCode ?? '',
    failedAttempts: 0,
    hintsUsed: 0,
    hints: [],
    revealedSolution: null,
    latestReview: null,
    passed: false,
    qaThread: [],
  };
}

export default function App() {
  const [session, setSession] = useState<TutorSession | null>(() => {
    try {
      const saved = localStorage.getItem(SESSION_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as TutorSession) : null;
    } catch {
      return null;
    }
  });

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === 'dark') return true;
      if (savedTheme === 'light') return false;
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    } catch {
      return false;
    }
  });

  const [activeView, setActiveView] = useState<AppView>('workspace');
  const [showSetup, setShowSetup] = useState<boolean>(() => session === null);
  const [isSetupLoading, setIsSetupLoading] = useState(false);
  const [isLessonLoading, setIsLessonLoading] = useState(false);
  const [isReviewLoading, setIsReviewLoading] = useState(false);
  const [isHintLoading, setIsHintLoading] = useState(false);
  const [isAskLoading, setIsAskLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage error
    }
  }, [isDark]);

  useEffect(() => {
    try {
      if (session) {
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
      } else {
        localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [session]);

  const handleStartTrack = async (language: string, level: TutorLevel) => {
    setError(null);
    setIsSetupLoading(true);
    try {
      const res = await fetch('/api/tutor/curriculum', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language, level }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate curriculum.');
      }

      const curriculum: CurriculumStep[] = data.curriculum;
      const firstLesson: LessonContent = data.firstLesson;

      const newSession: TutorSession = {
        language,
        level,
        trackTitle: data.trackTitle || `${language} ${level} Track`,
        curriculum,
        currentStepNumber: 1,
        stepsByNumber: {
          1: createEmptyStepState(firstLesson),
        },
        reviewLog: [],
      };

      setSession(newSession);
      setShowSetup(false);
      setActiveView('workspace');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start track.');
    } finally {
      setIsSetupLoading(false);
    }
  };

  const loadStepIfNeeded = async (targetSession: TutorSession, stepNumber: number) => {
    const existing = targetSession.stepsByNumber[stepNumber];
    if (existing?.lesson) {
      setSession((prev) =>
        prev ? { ...prev, currentStepNumber: stepNumber } : prev
      );
      setActiveView('workspace');
      return;
    }

    const meta = targetSession.curriculum.find((s) => s.stepNumber === stepNumber);
    if (!meta) return;

    setError(null);
    setIsLessonLoading(true);
    setSession((prev) =>
      prev ? { ...prev, currentStepNumber: stepNumber } : prev
    );
    setActiveView('workspace');

    try {
      const previousTitles = targetSession.curriculum
        .filter((s) => s.stepNumber < stepNumber)
        .map((s) => s.title);

      const res = await fetch('/api/tutor/lesson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: targetSession.language,
          level: targetSession.level,
          stepNumber: meta.stepNumber,
          stepTitle: meta.title,
          stepPhase: meta.phase,
          stepSummary: meta.summary,
          previousTitles,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load lesson.');
      }

      const lesson: LessonContent = data;
      setSession((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          currentStepNumber: stepNumber,
          stepsByNumber: {
            ...prev.stepsByNumber,
            [stepNumber]: createEmptyStepState(lesson),
          },
        };
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load lesson.');
    } finally {
      setIsLessonLoading(false);
    }
  };

  const handleCodeChange = (newCode: string) => {
    setSession((prev) => {
      if (!prev) return prev;
      const stepNum = prev.currentStepNumber;
      const current = prev.stepsByNumber[stepNum] || createEmptyStepState();
      return {
        ...prev,
        stepsByNumber: {
          ...prev.stepsByNumber,
          [stepNum]: {
            ...current,
            code: newCode,
          },
        },
      };
    });
  };

  const handleSubmitCode = async () => {
    if (!session || isReviewLoading) return;
    const stepNum = session.currentStepNumber;
    const stepState = session.stepsByNumber[stepNum];
    if (!stepState?.lesson || !stepState.code.trim()) return;

    setError(null);
    setIsReviewLoading(true);
    try {
      const res = await fetch('/api/tutor/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: session.language,
          level: session.level,
          lessonTitle: stepState.lesson.conceptTitle,
          exercisePrompt: stepState.lesson.exercisePrompt,
          expectedBehavior: stepState.lesson.expectedBehavior,
          userCode: stepState.code,
          failedAttempts: stepState.failedAttempts,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to review code.');
      }

      const review: CodeReviewResult = data;
      setSession((prev) => {
        if (!prev) return prev;
        const curr = prev.stepsByNumber[stepNum] || createEmptyStepState();
        const nextFailed = review.passed
          ? curr.failedAttempts
          : curr.failedAttempts + 1;
        const attemptNumber = curr.failedAttempts + 1;

        return {
          ...prev,
          stepsByNumber: {
            ...prev.stepsByNumber,
            [stepNum]: {
              ...curr,
              latestReview: review,
              passed: curr.passed || review.passed,
              failedAttempts: nextFailed,
            },
          },
          reviewLog: [
            {
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              stepNumber: stepNum,
              lessonTitle: curr.lesson?.conceptTitle || `Lesson ${stepNum}`,
              code: curr.code,
              review,
              attemptNumber,
              timestamp: new Date().toISOString(),
            },
            ...prev.reviewLog,
          ],
        };
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to review code.');
    } finally {
      setIsReviewLoading(false);
    }
  };

  const handleRequestHint = async (revealSolution: boolean) => {
    if (!session || isHintLoading) return;
    const stepNum = session.currentStepNumber;
    const stepState = session.stepsByNumber[stepNum];
    if (!stepState?.lesson) return;

    setError(null);
    setIsHintLoading(true);
    try {
      const res = await fetch('/api/tutor/hint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: session.language,
          level: session.level,
          lessonTitle: stepState.lesson.conceptTitle,
          exercisePrompt: stepState.lesson.exercisePrompt,
          expectedBehavior: stepState.lesson.expectedBehavior,
          userCode: stepState.code,
          hintCount: stepState.hintsUsed,
          failedAttempts: stepState.failedAttempts,
          revealSolution,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate hint.');
      }

      const hintResult: HintResult = data;
      setSession((prev) => {
        if (!prev) return prev;
        const curr = prev.stepsByNumber[stepNum] || createEmptyStepState();
        return {
          ...prev,
          stepsByNumber: {
            ...prev.stepsByNumber,
            [stepNum]: {
              ...curr,
              hintsUsed: curr.hintsUsed + (revealSolution ? 0 : 1),
              hints:
                !revealSolution && hintResult.hintText
                  ? [...curr.hints, hintResult.hintText]
                  : curr.hints,
              revealedSolution:
                revealSolution && hintResult.solutionCode
                  ? {
                      code: hintResult.solutionCode,
                      explanation: hintResult.solutionExplanation || '',
                    }
                  : curr.revealedSolution,
            },
          },
        };
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch hint.');
    } finally {
      setIsHintLoading(false);
    }
  };

  const handleAskQuestion = async (question: string) => {
    if (!session || isAskLoading) return;
    const stepNum = session.currentStepNumber;
    const stepState = session.stepsByNumber[stepNum];
    if (!stepState?.lesson) return;

    const userMsg = {
      id: `${Date.now()}-u`,
      role: 'user' as const,
      text: question,
      createdAt: new Date().toISOString(),
    };

    setSession((prev) => {
      if (!prev) return prev;
      const curr = prev.stepsByNumber[stepNum] || createEmptyStepState();
      return {
        ...prev,
        stepsByNumber: {
          ...prev.stepsByNumber,
          [stepNum]: {
            ...curr,
            qaThread: [...curr.qaThread, userMsg],
          },
        },
      };
    });

    setError(null);
    setIsAskLoading(true);
    try {
      const res = await fetch('/api/tutor/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: session.language,
          level: session.level,
          lessonTitle: stepState.lesson.conceptTitle,
          plainEnglishExplanation: stepState.lesson.plainEnglishExplanation,
          exercisePrompt: stepState.lesson.exercisePrompt,
          userCode: stepState.code,
          question,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to answer question.');
      }

      const tutorMsg = {
        id: `${Date.now()}-t`,
        role: 'tutor' as const,
        text: data.answer,
        createdAt: new Date().toISOString(),
      };

      setSession((prev) => {
        if (!prev) return prev;
        const curr = prev.stepsByNumber[stepNum] || createEmptyStepState();
        return {
          ...prev,
          stepsByNumber: {
            ...prev.stepsByNumber,
            [stepNum]: {
              ...curr,
              qaThread: [...curr.qaThread, tutorMsg],
            },
          },
        };
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to get answer.');
    } finally {
      setIsAskLoading(false);
    }
  };

  const handleResetSession = () => {
    setSession(null);
    setShowSetup(true);
    setError(null);
    setActiveView('workspace');
  };

  const currentStepState = session
    ? session.stepsByNumber[session.currentStepNumber] || createEmptyStepState()
    : createEmptyStepState();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <TopBar
        activeView={activeView}
        hasSession={Boolean(session) && !showSetup}
        onNavigate={(view) => {
          setShowSetup(false);
          setActiveView(view);
        }}
        onResetSession={handleResetSession}
        onNewTrack={() => {
          setError(null);
          setShowSetup(true);
        }}
      />

      {showSetup || !session ? (
        <TrackSetup
          initialLanguage={session?.language}
          initialLevel={session?.level}
          hasExistingSession={Boolean(session)}
          isDark={isDark}
          onToggleTheme={() => setIsDark((d) => !d)}
          onCancel={session ? () => setShowSetup(false) : undefined}
          onStart={handleStartTrack}
          isLoading={isSetupLoading}
          error={error}
        />
      ) : activeView === 'curriculum' ? (
        <CurriculumView
          language={session.language}
          level={session.level}
          trackTitle={session.trackTitle}
          curriculum={session.curriculum}
          currentStepNumber={session.currentStepNumber}
          stepsByNumber={session.stepsByNumber}
          onSelectStep={(num) => loadStepIfNeeded(session, num)}
        />
      ) : activeView === 'reviews' ? (
        <ReviewLogView
          language={session.language}
          entries={session.reviewLog}
          onOpenStep={(num) => loadStepIfNeeded(session, num)}
        />
      ) : (
        <LessonWorkspace
          language={session.language}
          level={session.level}
          trackTitle={session.trackTitle}
          curriculum={session.curriculum}
          currentStepNumber={session.currentStepNumber}
          stepState={currentStepState}
          isDark={isDark}
          isLessonLoading={isLessonLoading}
          isReviewLoading={isReviewLoading}
          isHintLoading={isHintLoading}
          isAskLoading={isAskLoading}
          error={error}
          onToggleTheme={() => setIsDark((d) => !d)}
          onSelectStep={(num) => loadStepIfNeeded(session, num)}
          onCodeChange={handleCodeChange}
          onSubmitCode={handleSubmitCode}
          onRequestHint={handleRequestHint}
          onAskQuestion={handleAskQuestion}
          onNextStep={() => {
            if (session.currentStepNumber < session.curriculum.length) {
              loadStepIfNeeded(session, session.currentStepNumber + 1);
            }
          }}
        />
      )}
    </div>
  );
}
