<div align="center">

# TalentPulse

**Real-time, context-aware AI interview copilot engineered for live technical and behavioral interviews.**

[![Next.js](https://img.shields.io/badge/Next.js-App_Router-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Tauri](https://img.shields.io/badge/Tauri-Desktop_Overlay-24c8db?logo=tauri&logoColor=white)](https://tauri.app/)
[![Deepgram](https://img.shields.io/badge/Deepgram-Live_STT-13ef93)](https://deepgram.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](LICENSE)

</div>

---

## Overview

**TalentPulse** listens to live interview questions, cross-references them against your resume and target job description, and surfaces concise, high-impact talking points in **Glance Mode**. Built on Next.js with a transparent viewport for Tauri desktop overlays, it keeps you focused on the conversation without breaking eye contact or reading walls of text.

## Key Features

- **Context-Grounded Strategy:** Synthesizes your resume and target job description so every response highlights relevant experience, tech stack alignment, and measurable outcomes.
- **Glance Mode Output:** Formats AI guidance into scannable, low-cognitive-load talking points built to be absorbed in seconds during a live call.
- **Dual Question Capture:**
  - **Live Speech Capture:** Real-time speech-to-text transcription using the Web Speech API baseline and a streaming audio hook architecture via `@deepgram/sdk`.
  - **Manual Fallback:** Instant text input with `Enter`-to-submit support for silent environments or text-based prompts.
- **Desktop Overlay Ready:** Configured with a transparent root canvas (`globals.css`) and Tauri bindings (`@tauri-apps/api`, `@tauri-apps/plugin-global-shortcut`) for frameless, always-on-top desktop operation.

## Architecture & Data Flow

```text
┌────────────────────────────┐     ┌──────────────────────────────────┐
│  Microphone / System Audio │     │  Session Context (Client State)  │
│  (Web Speech / Deepgram)   │     │  • Resume / Background           │
└─────────────┬──────────────┘     │  • Target Job Description        │
              │                    └────────────────┬─────────────────┘
              ▼                                     │
┌────────────────────────────┐                      │
│  Live Transcript Feed      │                      │
│  (app/page.tsx + hooks)    │                      │
└─────────────┬──────────────┘                      │
              │                                     │
              └──────────────────┬──────────────────┘
                                 ▼
                   POST /api/copilot (JSON)
                                 │
                                 ▼
                 ┌───────────────────────────────┐
                 │  app/api/copilot/route.ts     │
                 │  (LLM Strategy Generation)    │
                 └───────────────┬───────────────┘
                                 │
                                 ▼
                 ┌───────────────────────────────┐
                 │  Glance Mode Output Panel     │
                 │  (Instant Talking Points)     │
                 └───────────────────────────────┘
```

## Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Framework** | Next.js (App Router) & React 19 | Client UI, routing, and serverless API endpoints |
| **Language** | TypeScript | End-to-end type safety across UI, hooks, and API routes |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/postcss`) | Dark-mode slate/emerald UI and transparent overlay canvas |
| **Speech-to-Text** | Web Speech API & `@deepgram/sdk` | Real-time transcription and audio stream ingestion |
| **Desktop Shell** | Tauri (`@tauri-apps/api`, global-shortcut) | Frameless transparent window and global hotkeys |

## Project Structure

```text
talentpulse/
├── app/
│   ├── api/
│   │   └── copilot/
│   │       └── route.ts          # POST endpoint generating tailored interview talking points
│   ├── globals.css               # Tailwind v4 setup & transparent background rules
│   ├── layout.tsx                # Root HTML layout & TalentPulse metadata
│   └── page.tsx                  # InterviewCopilot UI (context inputs, capture, Glance Mode)
├── hooks/
│   └── useAudioStream.ts         # Custom React hook for live audio capture & streaming
├── public/                       # Static SVG icons and assets
├── postcss.config.mjs            # PostCSS configuration for Tailwind v4
├── package.json                  # Project scripts and dependencies
└── tsconfig.json                 # TypeScript compiler configuration
```

## Getting Started

### Prerequisites

- **Node.js** 20+
- **Package Manager:** `npm`, `pnpm`, or `yarn`
- **Rust & Tauri CLI** *(required only for native desktop overlay mode)*

### Installation

1. **Clone the repository and install dependencies:**

   ```bash
   git clone https://github.com/grunitzky-gilbert/talentpulse.git
   cd talentpulse
   npm install
   ```

2. **Configure environment variables:**

   Create a `.env.local` file in the root directory and add your API keys:

   ```env
   DEEPGRAM_API_KEY=your_deepgram_api_key
   OPENAI_API_KEY=your_llm_api_key
   ```

3. **Run the application:**

   * **Web Development Server:**
     ```bash
     npm run dev
     ```
     Open http://localhost:3000 in your browser.

   * **Tauri Desktop Overlay Mode:**
     ```bash
     npx tauri dev
     ```

## Usage Workflow

1. **Load Context:** Paste your **Resume / Background** into the left panel and the **Target Job Description** into the right panel.
2. **Capture Questions:**
   - Click **Start Listening** to transcribe the interviewer's question live, then click **Stop Listening** to trigger answer generation.
   - Alternatively, type or paste a question directly into the feed input and press `Enter`.
3. **Deliver with Glance Mode:** Scan the generated bullets in the **Instant Talking Points** card to structure a natural, well-paced response.

## API Reference

### `POST /api/copilot`

Generates concise interview talking points based on candidate context and a transcribed question.

**Request Body**

```json
{
  "resume": "Fullstack engineer with 3+ years building Node.js microservices and React apps...",
  "jobDesc": "Seeking a Software Engineer experienced in TypeScript, distributed systems, and AWS...",
  "question": "How do you prevent duplicate charges in an asynchronous payment checkout flow?"
}
```

**Success Response (`200 OK`)**

```json
{
  "answer": "• Lead with idempotency keys per checkout session...\n• Mention pending order states + webhook reconciliation...\n• Close with user-facing retry safeguards."
}
```

## Roadmap

- [ ] Accumulate finalized vs. interim speech segments cleanly in continuous dictation
- [ ] Stream live microphone/system audio through `hooks/useAudioStream.ts` + Deepgram WebSockets
- [ ] Stream LLM tokens from `/api/copilot` for sub-second time-to-first-bullet
- [ ] Bind `@tauri-apps/plugin-global-shortcut` for hands-free overlay visibility and mic toggling
- [ ] Persist resume and job description context in `localStorage` across sessions

## Contributing

Contributions are welcome! To propose a change:

1. Fork the repository and create a feature branch (`git checkout -b feat/your-feature`).
2. Commit your changes using clear, conventional commit messages (`git commit -m "feat: add Deepgram audio stream hook"`).
3. Push to your branch (`git push origin feat/your-feature`) and open a Pull Request.

## License

<<<<<<< HEAD
## License
Distributed under the MIT License. See [`LICENSE`](LICENSE) for more information.

=======
Distributed under the MIT License. See [`LICENSE`](LICENSE) for more information.
>>>>>>> 6089899 (feat: add copilot API route, Tauri overlay, and docs)
