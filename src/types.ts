export type TutorLevel = 'Beginner' | 'Intermediate';

export type CurriculumPhase = 'Basics' | 'Core Patterns' | 'Mini-Project';

export interface CurriculumStep {
  stepNumber: number;
  title: string;
  phase: CurriculumPhase;
  summary: string;
}

export interface LessonContent {
  stepNumber: number;
  conceptTitle: string;
  plainEnglishExplanation: string;
  shortExampleCode: string;
  exampleWalkthrough: string;
  exercisePrompt: string;
  starterCode: string;
  expectedBehavior: string;
}

export interface CodeReviewResult {
  passed: boolean;
  summary: string;
  bugs: string;
  style: string;
  betterWays: string;
}

export interface HintResult {
  hintText: string;
  solutionCode?: string;
  solutionExplanation?: string;
}

export interface QAMessage {
  id: string;
  role: 'user' | 'tutor';
  text: string;
  createdAt: string;
}

export interface ReviewLogEntry {
  id: string;
  stepNumber: number;
  lessonTitle: string;
  code: string;
  review: CodeReviewResult;
  attemptNumber: number;
  timestamp: string;
}

export interface StepState {
  lesson: LessonContent | null;
  code: string;
  failedAttempts: number;
  hintsUsed: number;
  hints: string[];
  revealedSolution: {
    code: string;
    explanation: string;
  } | null;
  latestReview: CodeReviewResult | null;
  passed: boolean;
  qaThread: QAMessage[];
}

export interface TutorSession {
  language: string;
  level: TutorLevel;
  trackTitle: string;
  curriculum: CurriculumStep[];
  currentStepNumber: number;
  stepsByNumber: Record<number, StepState>;
  reviewLog: ReviewLogEntry[];
}
