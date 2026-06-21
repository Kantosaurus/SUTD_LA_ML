# Linear Algebra for ML — Course & Quiz Site

An interactive **Next.js + React + TailwindCSS** website that teaches *Linear Algebra for Machine Learning* (university level) and lets students test themselves with **self-assessment quizzes — one per topic**, with worked solutions, KaTeX-rendered math, and instant feedback.

The site is generated from two source-of-truth files already in this repo:

- **`README.md`** (the course README) → the 7 **lessons**
- **`exercises/s1…s7_*.md`** → the 7 **question banks** (113 questions total)

A build-time script parses those into typed JSON; the app renders them. Edit the markdown, rebuild, and the site updates — no content is duplicated in code.

---

## Quick start

```bash
npm install      # install dependencies
npm run dev      # start dev server (also regenerates content) → http://localhost:3000
```

Other scripts:

```bash
npm run build    # production build (regenerates content first)
npm run start    # serve the production build
npm run content  # regenerate src/content/generated/** from README.md + exercises/
node scripts/test-logic.mjs   # validate content + quiz state-machine logic
```

> If port 3000 is busy: `npx next dev -p 3100`.

---

## How the quiz works (per your spec)

- **Instant feedback per question.** The student reads a question (math/code fully rendered), attempts it, clicks **Reveal solution**, then self-grades **“I got it”** or **“Review later.”** The choice is reflected immediately and the quiz auto-advances.
- **Quiz by topic.** There is one quiz per section (`/quiz/<topic>`).
- **Exhaust the full list.** A quiz is only complete once the student has been through **every** question in that section’s `/exercises` file. Progress resumes at the first un-attempted question.
- **Open-ended exercises** (proofs, derivations, coding tasks with no short written answer) show a *self-check* panel that points back to the lesson, so every question is still gradeable.
- **Results screen** shows attempted / got / review counts, a self-rated mastery bar, and a jump-list of flagged questions to revisit. Progress is saved to `localStorage`.

---

## Project structure

```
.
├── README.md                     # course content (SOURCE — parsed into lessons)
├── exercises/                    # exercise sheets (SOURCE — parsed into quizzes)
│   └── s1_…s7_*.md
├── scripts/
│   ├── build-content.mjs         # parses README + exercises → src/content/generated/*.json
│   └── test-logic.mjs            # offline tests for content + quiz logic
└── src/
    ├── app/
    │   ├── layout.tsx            # root layout, nav, footer
    │   ├── page.tsx              # Home (hero, how-it-works, topic cards, roadmap)
    │   ├── learn/                # /learn index + /learn/[slug] lesson pages
    │   └── quiz/                 # /quiz index + /quiz/[slug] quiz pages
    ├── components/
    │   ├── Markdown.tsx          # react-markdown + remark-math + rehype-katex + GFM
    │   ├── CodeBlock.tsx         # styled, copyable code blocks
    │   ├── QuizEngine.tsx        # the self-assessment quiz flow (client)
    │   ├── TopicCard.tsx         # topic card with live progress
    │   ├── Badges.tsx            # difficulty (★) + group badges
    │   ├── NavBar.tsx
    │   ├── ResetAllProgress.tsx
    │   └── useProgress.ts        # localStorage progress hook
    └── content/
        ├── index.ts              # typed accessors over the generated JSON
        ├── types.ts
        └── generated/            # build output (git-ignored)
```

---

## The content pipeline

`scripts/build-content.mjs` runs automatically before `dev` and `build` (via `predev`/`prebuild`). It:

1. Splits `README.md` into the 7 `## Section N — …` lessons (keeping math, tables, and code).
2. Parses each `exercises/sN_*.md` into questions, detecting the four groups
   (**Conceptual**, **Pencil & Paper**, **Applied ML**, **Coding**), the difficulty
   stars (★–★★★★), the prompt, and the worked solution (from the `<details>` blocks).
3. Emits typed JSON into `src/content/generated/` plus a `manifest.json` for nav/cards.

Current parse: **7 lessons, 7 banks, 113 questions** (21 with written solutions).

### Adding / editing content

- Edit `README.md` or the files in `exercises/` and run `npm run content` (or just restart `npm run dev`).
- To add a **new topic**, add its `sN_*.md` to `exercises/`, add a matching `## Section N` to `README.md`, and add one entry to the `SECTIONS` array at the top of `scripts/build-content.mjs`.

---

## Tech

- **Next.js 14** (App Router, static-generated pages) · **React 18** · **TypeScript**
- **Tailwind CSS** + `@tailwindcss/typography`
- **KaTeX** via `remark-math` + `rehype-katex` for all `$…$` / `$$…$$` math
- **react-markdown** + `remark-gfm` for tables / lists

---

## Accessibility & UX

- Keyboard shortcuts in the quiz: <kbd>R</kbd> reveal · <kbd>1</kbd> got it · <kbd>2</kbd> review · <kbd>←</kbd>/<kbd>→</kbd> navigate.
- `aria-live` region announces grading feedback to screen readers; visible focus rings; semantic landmarks.
- Responsive from mobile up; long equations scroll horizontally instead of breaking the layout.
