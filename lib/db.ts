import { neon } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import { sql, desc, eq } from "drizzle-orm";
import { submissions, type SubmissionSelect } from "./schema";
import { SubmissionPayload } from "./types";

/**
 * Neon Postgres access (via Drizzle ORM) for questionnaire submissions.
 *
 * The connection string is read from the environment. We deliberately refuse to
 * operate against a database named "pim" as a hard safety guardrail.
 */

const FORBIDDEN_DB = "pim";

function resolveConnectionString(): string | null {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.NEON_DATABASE_URL ||
    process.env.DATABASE_URL_UNPOOLED ||
    null
  );
}

/** Extract the database name from a postgres connection string, if possible. */
function databaseName(url: string): string {
  try {
    const u = new URL(url);
    return decodeURIComponent(u.pathname.replace(/^\//, "")).split("?")[0];
  } catch {
    return "";
  }
}

let cached: NeonHttpDatabase<{ submissions: typeof submissions }> | null = null;

/** Returns a configured Drizzle database client, or throws a clear, actionable error. */
export function getDb() {
  if (cached) return cached;

  const url = resolveConnectionString();
  if (!url) {
    throw new Error(
      "DATABASE_URL is not configured. Add a Neon connection string to your environment (never the 'pim' database).",
    );
  }

  if (databaseName(url).toLowerCase() === FORBIDDEN_DB) {
    throw new Error(
      "Refusing to connect: the configured DATABASE_URL points at the 'pim' database, which must never be touched.",
    );
  }

  cached = drizzle(neon(url), { schema: { submissions } });
  return cached;
}

/** Whether a database connection string is available at all. */
export function isDbConfigured(): boolean {
  return !!resolveConnectionString();
}

let schemaReady = false;

/** Create the submissions table on first use (idempotent, zero-config). */
export async function ensureSchema(): Promise<void> {
  if (schemaReady) return;
  const db = getDb();
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS submissions (
      id               TEXT PRIMARY KEY,
      part             TEXT NOT NULL,
      respondent_name  TEXT,
      respondent_role  TEXT,
      company          TEXT,
      answers          JSONB NOT NULL,
      created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
  // Additive columns for the saved AI brief + Cursor prompt (safe to re-run).
  await db.execute(sql`ALTER TABLE submissions ADD COLUMN IF NOT EXISTS brief TEXT`);
  await db.execute(sql`ALTER TABLE submissions ADD COLUMN IF NOT EXISTS cursor_prompt TEXT`);
  schemaReady = true;
}

/** App-facing submission shape (snake_case, JSON-friendly). */
export interface SubmissionRow {
  id: string;
  part: string;
  respondent_name: string | null;
  respondent_role: string | null;
  company: string | null;
  answers: Record<string, unknown>;
  brief: string | null;
  cursor_prompt: string | null;
  created_at: string;
}

function toRow(r: SubmissionSelect): SubmissionRow {
  return {
    id: r.id,
    part: r.part,
    respondent_name: r.respondentName ?? null,
    respondent_role: r.respondentRole ?? null,
    company: r.company ?? null,
    answers: (r.answers ?? {}) as Record<string, unknown>,
    brief: r.brief ?? null,
    cursor_prompt: r.cursorPrompt ?? null,
    created_at: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt),
  };
}

/** Insert (or upsert) a submission. */
export async function insertSubmission(payload: SubmissionPayload): Promise<void> {
  await ensureSchema();
  const db = getDb();
  const createdAt = new Date(payload.timestamp || Date.now());
  await db
    .insert(submissions)
    .values({
      id: payload.submissionId,
      part: payload.part,
      respondentName: payload.respondentName ?? null,
      respondentRole: payload.respondentRole ?? null,
      company: payload.company ?? null,
      answers: payload.answers ?? {},
      createdAt,
    })
    .onConflictDoUpdate({
      target: submissions.id,
      set: {
        part: payload.part,
        respondentName: payload.respondentName ?? null,
        respondentRole: payload.respondentRole ?? null,
        company: payload.company ?? null,
        answers: payload.answers ?? {},
      },
    });
}

/** List submissions, newest first. */
export async function listSubmissions(): Promise<SubmissionRow[]> {
  await ensureSchema();
  const db = getDb();
  const rows = await db.select().from(submissions).orderBy(desc(submissions.createdAt));
  return rows.map(toRow);
}

/**
 * Attach the generated AI brief and/or Cursor prompt to an existing submission.
 * No-op if the submission id does not exist.
 */
export async function saveBriefArtifacts(
  id: string,
  artifacts: { brief?: string | null; cursorPrompt?: string | null },
): Promise<void> {
  await ensureSchema();
  const db = getDb();
  const set: { brief?: string | null; cursorPrompt?: string | null } = {};
  if (artifacts.brief !== undefined) set.brief = artifacts.brief;
  if (artifacts.cursorPrompt !== undefined) set.cursorPrompt = artifacts.cursorPrompt;
  if (Object.keys(set).length === 0) return;
  await db.update(submissions).set(set).where(eq(submissions.id, id));
}

/** Permanently delete a submission by id. */
export async function deleteSubmission(id: string): Promise<void> {
  await ensureSchema();
  const db = getDb();
  await db.delete(submissions).where(eq(submissions.id, id));
}

/** Fetch a single submission by id. */
export async function getSubmission(id: string): Promise<SubmissionRow | null> {
  await ensureSchema();
  const db = getDb();
  const rows = await db.select().from(submissions).where(eq(submissions.id, id)).limit(1);
  return rows[0] ? toRow(rows[0]) : null;
}
