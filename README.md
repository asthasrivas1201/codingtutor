# CodexLab — Interactive Coding Tutor

CodexLab is an interactive, AI-guided coding tutor web application that teaches programming step by step—starting from foundational concepts and building up to compact mini-projects.

You pick a language (Python, Rust, JavaScript, TypeScript, Go, C++, or any custom language) and your current level (**Beginner** or **Intermediate**), and CodexLab guides you through one small concept and one tiny coding exercise at a time without spoiling the answer.

## Features

- **Custom Step-by-Step Curriculum**: Generates a 7-step learning track progressing from **Basics** and **Core Patterns** to **Mini-Projects**.
- **One Concept at a Time**: Each lesson presents a plain-English explanation, a short runnable code example with a walkthrough, and a focused coding exercise.
- **Built-in Code Workbench**: Includes line numbers, Tab indentation, starter-code reset, copy-to-clipboard, `Ctrl/Cmd + Enter` submission, and Light/Dark theme support.
- **No-Spoiler Hint & Solution Gate**:
  - Solutions stay hidden while you work on an exercise.
  - **Ask for a Hint** gives a Socratic nudge without revealing the full answer.
  - **Reveal Solution** unlocks only after you ask for a hint or get stuck twice (`2` failed attempts).
- **Structured Code Review**: Every submission is evaluated across three dimensions:
  1. **Bugs & Correctness**
  2. **Style & Readability**
  3. **Better Ways to Write It**
- **Concept Q&A & Review Log**: Ask clarifying questions right inside a lesson without spoiling the exercise, browse your full curriculum roadmap, and revisit past submissions in the Review Log.
- **Local Progress Persistence**: Automatically saves your active track, code drafts, hints, and review history in `localStorage`.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Backend**: Node.js, Express (`server.ts`)
- **AI SDK**: `@google/genai` (`gemini-4-hydrogen` via server-side API routes)

## Project Structure

```text
├── server.ts                  # Express server, Vite dev middleware, and /api/tutor/* routes
├── index.html                 # HTML entry point and Google Fonts
├── src/
│   ├── App.tsx                # Session state, localStorage persistence, and view routing
│   ├── types.ts               # Shared TypeScript interfaces
│   ├── index.css              # Tailwind CSS v4 config and typography tokens
│   └── components/
│       ├── TopBar.tsx         # Navigation header
│       ├── TrackSetup.tsx     # Language and skill-level onboarding
│       ├── LessonWorkspace.tsx# Two-column lesson, Q&A, hints, and code review UI
│       ├── CodeEditor.tsx     # Code editor with line numbers and keyboard shortcuts
│       ├── CurriculumView.tsx # 7-step progress roadmap
│       └── ReviewLogView.tsx  # Filterable archive of past code reviews
└── .env.example               # Environment variable template
```

## Getting Started

### Prerequisites

- **Node.js** 20+ (Node 22+ recommended)
- A **Gemini API key**

### Installation

1. Clone the repository:
   ```bash
   git clone <your-repo-url>
   cd <your-repo-folder>
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   ```bash
   cp .env.example .env
   ```
   Open `.env` and set your `GEMINI_API_KEY`:
   ```env
   GEMINI_API_KEY="your-gemini-api-key"
   ```

### Running Locally

Start the development server (Express + Vite middleware on port `3000`):

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

### Production Build

```bash
npm run build
npm start
```

### Type Checking

```bash
npm run lint
```

## API Endpoints

All Gemini calls are handled server-side in `server.ts`:

- `POST /api/tutor/curriculum` — Generates a 7-step curriculum and Lesson 1 for the chosen language and level.
- `POST /api/tutor/lesson` — Generates the explanation, short example, and tiny exercise for a requested step.
- `POST /api/tutor/review` — Evaluates submitted code for correctness, bugs, style, and better ways to write it.
- `POST /api/tutor/hint` — Returns a Socratic hint, or the reference solution once unlocked.
- `POST /api/tutor/ask` — Answers a learner's clarifying question about the current concept without spoiling the exercise.

## License

Apache-2.0
