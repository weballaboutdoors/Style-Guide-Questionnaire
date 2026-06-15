# Website Brand & Style Discovery Questionnaire

An executive-level, interactive discovery app. It collects everything needed to build a website
style guide and creative brief, and appends every submission as a row to a shared Google Sheet.

Built from two source prompts (`style-guide-questionaire-starter-prompt.txt` + `prompt-2.txt`),
merged into a single 3-part process.

## The 3-part process

1. **Part 1 - Executive Questionnaire** (`/questionnaire`): ~19 sections, every question type
   (multiple choice, multi-select, bipolar sliders, drag-to-rank, color picker, URL galleries,
   open text), plus per-section Decision Confidence.
2. **Part 2 - Competitive Analysis Workshop** (`/workshop`): landscape mapping, competitor
   scorecard, gaps & opportunities.
3. **Part 3 - AI Style Guide & Creative Brief** (`/brief`): deliverables list today; AI generation
   is a planned later phase.

## Tech

- Next.js 16 (App Router) + React 19 + Tailwind v4
- Server route `app/api/submit/route.ts` → local JSON backup + Google Sheets webhook
- Progress auto-saved to `localStorage` (stop and resume anytime)

> Requires **Node 20+** (this machine: `nvm use 20`).

## Run locally

```bash
nvm use 20
npm install
npm run dev   # http://localhost:3000
```

## Editing the questionnaire

All content is data-driven - no component edits required:

- Part 1: `lib/questions.ts`
- Part 2: `lib/workshop.ts`

Add/rename/reorder sections and questions there; the wizard renders whatever is defined.

## Environment variables

Set in `.env.local` (and in Vercel project settings for production):

| Variable | Purpose |
|----------|---------|
| `SHEETS_WEBHOOK_URL` | Google Apps Script Web App `/exec` URL (the sheet endpoint) |
| `SHEETS_SHARED_SECRET` | Optional shared secret; must match `SHARED_SECRET` in the Apps Script |
| `ANTHROPIC_API_KEY` | Anthropic API key for Part 3 style guide generation — get it at console.anthropic.com/settings/keys |

## How collection works

`/api/submit` flattens each submission to scalar columns and POSTs `{ secret, data }` to the
Apps Script webhook, which appends a row and auto-manages header columns. A local copy is also
written to `data/responses.json` for dev convenience.

> On Vercel the filesystem is ephemeral, so the local backup does **not** persist in production.
> The Google Sheet is the source of truth.

## Deploy to Vercel

1. Push the repo to GitHub and import it in Vercel (or `vercel`).
2. Add `SHEETS_WEBHOOK_URL` (and `SHEETS_SHARED_SECRET` if used) as Environment Variables.
3. Deploy. Share the production URL with executives.
