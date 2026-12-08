import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MODEL_NAME = 'gemini-4-hydrogen';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please add your key in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('GEMINI_API_KEY')) {
    return { status: 500, message: msg };
  }
  if (msg.includes('403') || msg.includes('PERMISSION_DENIED')) {
    return {
      status: 403,
      message:
        'API key permission denied. Please verify your GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (msg.includes('400') || msg.includes('API_KEY_INVALID')) {
    return {
      status: 400,
      message:
        'Invalid API key or request. Please check your GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'Rate limit reached on the Gemini API. Please wait a moment and try again.',
    };
  }
  return { status: 500, message: msg || 'Unexpected error communicating with Gemini API.' };
}

async function withRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastErr: unknown;
  for (let i = 0; i <= retries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient =
        msg.includes('503') ||
        msg.includes('500') ||
        msg.includes('ECONNRESET') ||
        msg.includes('fetch failed');
      if (!isTransient || i === retries) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 500 * (i + 1)));
    }
  }
  throw lastErr;
}

const app = express();
app.use(express.json({ limit: '1mb' }));

app.post('/api/tutor/curriculum', async (req: Request, res: Response) => {
  try {
    const { language, level } = req.body as {
      language?: string;
      level?: string;
    };
    if (!language || !level) {
      res.status(400).json({ error: 'language and level are required.' });
      return;
    }

    const ai = getAiClient();
    const systemInstruction = `You are a patient, crystal-clear interactive coding tutor for ${language} at the ${level} level.
Rules:
1. Build a step-by-step 7-step curriculum starting from fundamentals appropriate for a ${level} learner and progressing to 2 small practical mini-projects (steps 6 and 7).
2. Also produce Lesson 1 right away: explain ONE small concept in plain English (2-3 short, friendly sentences, no jargon overload), provide a short runnable code example (4-10 lines) with a 1-2 sentence walkthrough, and give ONE tiny coding exercise for the learner to solve themselves.
3. NEVER put the solution in starterCode or exercisePrompt. starterCode should only have a short comment or empty function/scaffold if helpful.`;

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Create a 7-step ${language} curriculum for a ${level} learner and generate Lesson 1.`,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              trackTitle: {
                type: Type.STRING,
                description: 'Concise title for the learning track, e.g. "Python Fundamentals to Mini-Projects".',
              },
              curriculum: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    stepNumber: { type: Type.INTEGER },
                    title: { type: Type.STRING },
                    phase: {
                      type: Type.STRING,
                      description: 'Must be one of: "Basics", "Core Patterns", "Mini-Project".',
                    },
                    summary: { type: Type.STRING },
                  },
                  required: ['stepNumber', 'title', 'phase', 'summary'],
                },
              },
              firstLesson: {
                type: Type.OBJECT,
                properties: {
                  stepNumber: { type: Type.INTEGER },
                  conceptTitle: { type: Type.STRING },
                  plainEnglishExplanation: { type: Type.STRING },
                  shortExampleCode: { type: Type.STRING },
                  exampleWalkthrough: { type: Type.STRING },
                  exercisePrompt: { type: Type.STRING },
                  starterCode: { type: Type.STRING },
                  expectedBehavior: { type: Type.STRING },
                },
                required: [
                  'stepNumber',
                  'conceptTitle',
                  'plainEnglishExplanation',
                  'shortExampleCode',
                  'exampleWalkthrough',
                  'exercisePrompt',
                  'starterCode',
                  'expectedBehavior',
                ],
              },
            },
            required: ['trackTitle', 'curriculum', 'firstLesson'],
          },
        },
      })
    );

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json(parsed);
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

app.post('/api/tutor/lesson', async (req: Request, res: Response) => {
  try {
    const {
      language,
      level,
      stepNumber,
      stepTitle,
      stepPhase,
      stepSummary,
      previousTitles,
    } = req.body as {
      language?: string;
      level?: string;
      stepNumber?: number;
      stepTitle?: string;
      stepPhase?: string;
      stepSummary?: string;
      previousTitles?: string[];
    };

    if (!language || !level || !stepNumber || !stepTitle) {
      res.status(400).json({ error: 'Missing required lesson parameters.' });
      return;
    }

    const ai = getAiClient();
    const systemInstruction = `You are a patient interactive coding tutor for ${language} (${level} level).
Rules:
1. Teach ONE small concept at a time in plain English (2-4 crisp sentences).
2. Provide a short, idiomatic code example (4-12 lines) and a brief walkthrough.
3. Give ONE tiny, self-contained coding exercise for the learner to solve themselves. If this step is a Mini-Project, keep the scope compact enough to write cleanly in 15-30 lines.
4. NEVER include the exercise solution in starterCode or exercisePrompt.`;

    const prevContext =
      previousTitles && previousTitles.length > 0
        ? `Previous lessons covered: ${previousTitles.join(', ')}.`
        : '';

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Generate Step ${stepNumber}: "${stepTitle}" (Phase: ${stepPhase || 'Basics'}). Goal: ${stepSummary || stepTitle}. ${prevContext}`,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              stepNumber: { type: Type.INTEGER },
              conceptTitle: { type: Type.STRING },
              plainEnglishExplanation: { type: Type.STRING },
              shortExampleCode: { type: Type.STRING },
              exampleWalkthrough: { type: Type.STRING },
              exercisePrompt: { type: Type.STRING },
              starterCode: { type: Type.STRING },
              expectedBehavior: { type: Type.STRING },
            },
            required: [
              'stepNumber',
              'conceptTitle',
              'plainEnglishExplanation',
              'shortExampleCode',
              'exampleWalkthrough',
              'exercisePrompt',
              'starterCode',
              'expectedBehavior',
            ],
          },
        },
      })
    );

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json(parsed);
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

app.post('/api/tutor/review', async (req: Request, res: Response) => {
  try {
    const {
      language,
      level,
      lessonTitle,
      exercisePrompt,
      expectedBehavior,
      userCode,
      failedAttempts,
    } = req.body as {
      language?: string;
      level?: string;
      lessonTitle?: string;
      exercisePrompt?: string;
      expectedBehavior?: string;
      userCode?: string;
      failedAttempts?: number;
    };

    if (!language || !exercisePrompt || typeof userCode !== 'string') {
      res.status(400).json({ error: 'language, exercisePrompt, and userCode are required.' });
      return;
    }

    const ai = getAiClient();
    const attemptsSoFar = Number(failedAttempts ?? 0);

    const systemInstruction = `You are a strict yet encouraging ${language} coding tutor for a ${level} student.
You must evaluate the student's code submission for the current tiny exercise and review it specifically across three dimensions:
1. Bugs & Correctness: Does it compile/run cleanly and satisfy the exercise prompt? Mention exact bugs, syntax issues, or missed edge cases.
2. Style & Readability: Comment on naming, formatting, indentation, and idiomatic ${language} style.
3. Better Ways to Write It: Suggest cleaner, more idiomatic, or safer patterns in ${language}.

CRITICAL PEDAGOGICAL RULE:
- Do NOT write out the complete solution code if the student did NOT pass!
- Current failed attempts before this submission: ${attemptsSoFar}.
- If passed is false, give clear, actionable guidance pointing to the issue without handing them the full fixed solution code.`;

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Lesson: ${lessonTitle}
Exercise Prompt: ${exercisePrompt}
Expected Behavior: ${expectedBehavior}

Student's Code:
\`\`\`${language.toLowerCase()}
${userCode}
\`\`\`

Evaluate whether the student's code correctly solves the exercise and provide a structured review.`,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              passed: {
                type: Type.BOOLEAN,
                description: 'True only if the code is valid and solves the exercise prompt correctly.',
              },
              summary: {
                type: Type.STRING,
                description: '1-2 sentence overall assessment.',
              },
              bugs: {
                type: Type.STRING,
                description: 'Detailed review of bugs, syntax errors, or logic gaps (or confirmation that there are none).',
              },
              style: {
                type: Type.STRING,
                description: 'Feedback on naming, formatting, and language conventions.',
              },
              betterWays: {
                type: Type.STRING,
                description: 'Suggestions for cleaner, more idiomatic ways to write this code (without leaking the full answer if passed is false).',
              },
            },
            required: ['passed', 'summary', 'bugs', 'style', 'betterWays'],
          },
        },
      })
    );

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json(parsed);
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

app.post('/api/tutor/hint', async (req: Request, res: Response) => {
  try {
    const {
      language,
      level,
      lessonTitle,
      exercisePrompt,
      expectedBehavior,
      userCode,
      hintCount,
      failedAttempts,
      revealSolution,
    } = req.body as {
      language?: string;
      level?: string;
      lessonTitle?: string;
      exercisePrompt?: string;
      expectedBehavior?: string;
      userCode?: string;
      hintCount?: number;
      failedAttempts?: number;
      revealSolution?: boolean;
    };

    if (!language || !exercisePrompt) {
      res.status(400).json({ error: 'language and exercisePrompt are required.' });
      return;
    }

    const allowSolution = Boolean(revealSolution);
    const ai = getAiClient();

    const systemInstruction = allowSolution
      ? `You are an interactive ${language} coding tutor (${level} level). The learner has asked for the solution after getting stuck or requesting help. Provide a supportive explanation, the clean idiomatic solution code, and a brief explanation of why it works.`
      : `You are a Socratic ${language} coding tutor (${level} level).
The learner asked for a hint (Hint #${Number(hintCount ?? 0) + 1}, failed attempts: ${Number(failedAttempts ?? 0)}).
CRITICAL RULE: Do NOT give the full solution code! Give ONE small, helpful nudge in plain English based on what they have written so far.`;

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Lesson: ${lessonTitle}
Exercise: ${exercisePrompt}
Expected behavior: ${expectedBehavior}
Current learner code:
\`\`\`${language.toLowerCase()}
${userCode || '(empty)'}
\`\`\`
${allowSolution ? 'Provide a hint summary, solutionCode, and solutionExplanation.' : 'Provide only hintText without giving away the solution.'}`,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: allowSolution
            ? {
                type: Type.OBJECT,
                properties: {
                  hintText: { type: Type.STRING },
                  solutionCode: { type: Type.STRING },
                  solutionExplanation: { type: Type.STRING },
                },
                required: ['hintText', 'solutionCode', 'solutionExplanation'],
              }
            : {
                type: Type.OBJECT,
                properties: {
                  hintText: { type: Type.STRING },
                },
                required: ['hintText'],
              },
        },
      })
    );

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json(parsed);
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

app.post('/api/tutor/ask', async (req: Request, res: Response) => {
  try {
    const {
      language,
      level,
      lessonTitle,
      plainEnglishExplanation,
      exercisePrompt,
      userCode,
      question,
    } = req.body as {
      language?: string;
      level?: string;
      lessonTitle?: string;
      plainEnglishExplanation?: string;
      exercisePrompt?: string;
      userCode?: string;
      question?: string;
    };

    if (!language || !question) {
      res.status(400).json({ error: 'language and question are required.' });
      return;
    }

    const ai = getAiClient();
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Lesson: ${lessonTitle}
Concept explained: ${plainEnglishExplanation}
Exercise: ${exercisePrompt}
Learner's current code:
${userCode || '(empty)'}

Learner's question: ${question}`,
        config: {
          systemInstruction: `You are a patient ${language} coding tutor (${level} level). Answer the learner's question in plain English in 2-4 clear sentences. Never give away the direct solution to their current exercise.`,
        },
      })
    );

    res.json({ answer: (response.text ?? '').trim() });
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CodexLab server running on http://localhost:${PORT}`);
  });
}

startServer();
