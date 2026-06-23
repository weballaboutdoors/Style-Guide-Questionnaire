# Website Brand & Style Discovery

An executive-level, picture-driven discovery app that turns leadership input into a complete
website **style guide and creative brief**. It collects design direction through a visual
questionnaire, generates an AI brief (colors, typography, voice, components, homepage strategy),
and produces a ready-to-paste **Cursor implementation prompt** plus downloadable **PDF** and
**page mockups**. Every submission is stored in Postgres and viewable on a readable Responses page.

## The 2-part process

1. **Part 1: Executive Questionnaire** (`/questionnaire`)
   10 design-focused sections covering business goals, audience, brand personality, industry
   positioning, visual style, color, typography, inspiration, tone/voice, and executive vision.
   It is heavily visual: image-choice style cards, live Google-Font previews, and clickable
   personality pairs. A sticky **Live Preview** renders a mini website that updates as answers
   are chosen.

   **Answer-driven color and type.** The color palettes and font shortlist are *generated from
   the respondent's own earlier answers* (brand personality, design styles, photography mood,
   type scale), not picked from a fixed list. The palette-choice cards, the Coolors-style
   "build your own" generator, and the font cards all reflect the brand profile derived so far.
   Generation is deterministic, so any selection resolves back to the same colors/font anywhere
   downstream (Live Preview, brief, mockups, responses). See `lib/generate.ts`.

2. **Part 2: AI Style Guide & Creative Brief** (`/brief`)
   Streams a structured brief from Anthropic Claude, then renders:
   - a **Visual Direction Board** (palette swatches + typography samples),
   - the full brief in clean sections,
   - **Download PDF** of the brief,
   - **Cursor Prompt** download (`.md` with design tokens, Tailwind config, and page specs),
   - **Page Mockups** (Home / Category / Product) themed from the answers with placeholder copy.

   When a brief finishes generating, the full brief text and the Cursor prompt are **saved back
   to that submission** (via `/api/brief/save`) so they appear on the Responses page.

A separate **Responses** page (`/responses`) lists every submission in a readable, labeled format
(slugs translated to real question text, multi-selects as chips, palettes as swatches). Each
response also shows:
- a **"Direction at a glance"** board (typography specimen, color roles, and a mini website
  preview rebuilt from that submission),
- the saved **Cursor prompt** with copy / download / preview controls (when generated),
- a **Delete response** button (with an inline confirm) that permanently removes the row.

## Tech stack

- **Next.js 16** (App Router, Turbopack) + **React 19** + **Tailwind CSS v4**
- **Vercel AI SDK** (`ai`, `@ai-sdk/react`, `@ai-sdk/anthropic`) for streaming brief generation
- **Neon Postgres** via **Drizzle ORM** (`drizzle-orm`, `@neondatabase/serverless`) for storage
- **@react-pdf/renderer** for server-side PDF generation
- Progress auto-saved to `localStorage` (stop and resume anytime)

> Requires **Node 20+** (this machine: `nvm use 20`).

## Routes

| Route | Type | Purpose |
|-------|------|---------|
| `/` | static | Landing page / overview of the 2-part process |
| `/questionnaire` | static | Part 1 visual questionnaire (the Wizard) |
| `/brief` | static | Part 2 AI brief, Direction Board, mockups, downloads |
| `/responses` | dynamic | Readable list of all submissions (reads Postgres) |
| `/api/submit` | function | Persists a submission to Neon (+ optional Sheets mirror) |
| `/api/brief` | function | Streams the AI style guide from Anthropic |
| `/api/brief/save` | function | Saves the generated brief + Cursor prompt onto a submission |
| `/api/responses/delete` | function | Permanently deletes a submission |
| `/api/pdf` | function | Renders the brief to a downloadable PDF |

## Project structure

```
app/
  page.tsx                Landing page
  layout.tsx              Global nav + header-actions slot
  questionnaire/page.tsx  Part 1 entry (renders Wizard)
  brief/page.tsx          Part 2: AI brief, Direction Board, mockups, downloads
  responses/page.tsx      Readable submissions list (server component, reads DB)
  api/submit/route.ts          Write submission -> Neon (+ best-effort Sheets mirror)
  api/brief/route.ts           Stream brief from Anthropic
  api/brief/save/route.ts      Save brief + Cursor prompt onto a submission
  api/responses/delete/route.ts Permanently delete a submission
  api/pdf/route.ts             Render brief PDF
components/
  Wizard.tsx              Multi-step form, progress, localStorage, two-column layout
  Fields.tsx              All question field types + visual mockups/specimens
  LivePreview.tsx         Sticky mini-site preview driven by answers
  ResponseSummary.tsx     Per-response "Direction at a glance" board (reuses the theme engine)
  PromptBlock.tsx         Saved Cursor prompt viewer (copy / download / preview)
  DeleteResponseButton.tsx Inline-confirm permanent delete for a response
  PageMockups.tsx         Home/Category/Product full-page mockups + spec for the prompt
  HeaderActions.tsx       Context to inject page actions into the global nav
lib/
  questions.ts            Part 1 content (data-driven; edit here to change the questionnaire)
  types.ts                Shared TypeScript types
  generate.ts             Answer-driven palette + font generation (deterministic)
  theme.ts                Derives colors/font/radius/density from answers (shared engine)
  briefPrompt.ts          System + user prompt for the AI brief (+ dash sanitizer)
  BriefPDF.tsx            React-PDF document for the brief
  schema.ts               Drizzle table definition (submissions)
  db.ts                   Drizzle client + queries + "pim" guardrail
  storage.ts              Local JSON backup (dev only)
drizzle.config.ts         drizzle-kit config (schema/migrations)
```

## Data & storage

`/api/submit` writes each submission to **Neon Postgres** (the source of truth) via Drizzle. If
`SHEETS_WEBHOOK_URL` is configured, it also mirrors the row to a Google Sheet on a best-effort
basis (a Sheets failure never blocks the submission). A local copy is written to
`data/responses.json` for dev convenience only (ephemeral on Vercel).

The `submissions` table is created automatically on first use (`CREATE TABLE IF NOT EXISTS`), and
the `brief` / `cursor_prompt` columns are added idempotently (`ALTER TABLE ... ADD COLUMN IF NOT
EXISTS`), so no migration step is strictly required, but `drizzle-kit` is available for managed
schema changes.

### Schema (`submissions`)

| Column | Type | Notes |
|--------|------|-------|
| `id` | text (PK) | submission id |
| `part` | text | `questionnaire` |
| `respondent_name` | text | |
| `respondent_role` | text | (collected on older submissions; intro card now asks name + website) |
| `company` | text | the website the questionnaire is for |
| `answers` | jsonb | full answers object |
| `brief` | text | saved AI brief text (filled when the brief is generated) |
| `cursor_prompt` | text | saved Cursor implementation prompt (markdown) |
| `created_at` | timestamptz | defaults to `now()` |

> **Safety guardrail:** `lib/db.ts` refuses to connect if `DATABASE_URL` points at a database
> named `pim`, and throws a clear error. Use a dedicated database.

## Environment variables

Set in `.env.local` (and in Vercel project settings for production):

| Variable | Required | Purpose |
|----------|----------|---------|
| `DATABASE_URL` | Yes | Neon Postgres connection string (pooled). Also reads `POSTGRES_URL` / `NEON_DATABASE_URL` / `DATABASE_URL_UNPOOLED` as fallbacks. |
| `ANTHROPIC_API_KEY` | Yes | Anthropic key for the AI brief (get it at console.anthropic.com/settings/keys) |
| `SHEETS_WEBHOOK_URL` | Optional | Google Apps Script `/exec` URL to mirror submissions to a sheet |
| `SHEETS_SHARED_SECRET` | Optional | Shared secret; only needed if your Apps Script enforces one |

When using the Vercel + Neon integration, `DATABASE_URL` (and the other `POSTGRES_*` vars) are
injected automatically; pull them locally with `vercel env pull`.

## Run locally

```bash
nvm use 20
npm install
# add .env.local with DATABASE_URL + ANTHROPIC_API_KEY (see above)
npm run dev   # http://localhost:3000
```

## Database commands (Drizzle)

```bash
npm run db:push      # sync the Drizzle schema to the database (create/alter tables)
npm run db:generate  # generate SQL migration files from the schema
npm run db:studio    # open Drizzle Studio to browse/edit data
```

> `drizzle-kit` reads `DATABASE_URL` from the environment. For migrations/push prefer the
> non-pooling URL (`DATABASE_URL_UNPOOLED` / `POSTGRES_URL_NON_POOLING`).

## Editing the questionnaire

Part 1 is fully data-driven, so no component edits are required. Edit `lib/questions.ts` to
add, rename, reorder, or retype sections and questions; the Wizard renders whatever is defined.
Supported question types live in `lib/types.ts` (`QuestionType`): `text`, `textarea`, `single`,
`multi`, `url`, `image-choice`, `palette-choice`, `font-choice`, `personality-pair`,
`palette-generator`.

## Generation & theming

`lib/generate.ts` turns the respondent's answers into a brand profile (hue, saturation, contrast)
and produces the custom **color palettes** (role-ordered: background, nav, button, text, accent)
and the **font shortlist** offered in Part 1. It is deterministic and exposes resolvers
(`paletteColors`, `paletteLabel`, `fontFamilyFor`, `fontLabelFor`) plus `randomThemedPalette` for
the interactive generator, with legacy fallbacks so older saved submissions still resolve.

`lib/theme.ts` is the shared engine that derives a full theme (page/nav/button/text/accent colors,
font family, corner radius, layout density, imagery mood) from the answers, resolving the selected
generated palette/font. It powers the Live Preview, the per-response Direction board, and the Page
Mockups, and the same role mapping is described in the Cursor prompt. App-wide chrome colors are
themed via Tailwind `@theme` overrides in `app/globals.css` (a 1990s Seattle Mariners palette:
Northwest teal + navy mapped onto the `indigo`/`violet` scales).

> **AI note:** Anthropic returns an internal error when a request payload contains literal em/en
> dash characters, so `lib/briefPrompt.ts` strips them from the system prompt and the answers
> before sending, and `/api/brief` caps output at 8k tokens.

## Deploy to Vercel

1. Push to GitHub and import the repo in Vercel.
2. In the project **Storage** tab, create a **Neon Postgres** database and connect it to the
   project. This injects `DATABASE_URL` (and related vars) across environments.
3. Add `ANTHROPIC_API_KEY` (and optionally the `SHEETS_*` vars).
4. Deploy. The `submissions` table auto-creates on first submission (or run `npm run db:push`).
5. Share the production URL; view submissions at `/responses`.
