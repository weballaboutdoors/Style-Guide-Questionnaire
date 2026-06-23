import Link from "next/link";
import { listSubmissions, isDbConfigured, type SubmissionRow } from "@/lib/db";
import { questionnaireSections } from "@/lib/questions";
import { Answers, Option, Question } from "@/lib/types";
import ResponseSummary from "@/components/ResponseSummary";
import PromptBlock from "@/components/PromptBlock";
import DeleteResponseButton from "@/components/DeleteResponseButton";
import { paletteColors, paletteLabel, fontFamilyFor, fontLabelFor } from "@/lib/generate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface QMeta extends Question {
  sectionTitle: string;
}

const Q_BY_ID: Map<string, QMeta> = (() => {
  const m = new Map<string, QMeta>();
  for (const section of questionnaireSections) {
    for (const q of section.questions) m.set(q.id, { ...q, sectionTitle: section.title });
  }
  return m;
})();

const HEX = /^#[0-9a-f]{6}$/i;
function isHexArray(v: unknown): v is string[] {
  return Array.isArray(v) && v.length > 0 && v.every((x) => typeof x === "string" && HEX.test(x));
}

function optionLabel(options: Option[] | undefined, value: string): string {
  return options?.find((o) => o.value === value)?.label ?? value;
}

function prettifyKey(key: string): string {
  return key
    .replace(/^confidence_/, "Decision confidence: ")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function Swatch({ hex, label }: { hex: string; label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2 py-1">
      <span className="h-4 w-4 rounded-full border border-white shadow-sm" style={{ background: hex }} />
      <code className="text-xs text-slate-600">{label ?? hex.toLowerCase()}</code>
    </span>
  );
}

function Chips({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((t, i) => (
        <span key={i} className="rounded-full bg-indigo-50 px-2.5 py-1 text-sm font-medium text-indigo-700">
          {t}
        </span>
      ))}
    </div>
  );
}

/** Render a single answer value based on its question type. */
function AnswerValue({ q, value, answers }: { q: QMeta | undefined; value: unknown; answers: Answers }) {
  // Custom palette / color picker: array of hex codes -> swatches.
  if (isHexArray(value)) {
    return (
      <div className="flex flex-wrap gap-1.5">
        {value.map((hex, i) => (
          <Swatch key={i} hex={hex} />
        ))}
      </div>
    );
  }

  // Palette choice: values resolve to answer-generated palettes (with legacy fallback).
  if (q?.type === "palette-choice" && Array.isArray(value)) {
    return (
      <div className="space-y-2">
        {value.map((val, i) => {
          const colors = paletteColors(answers, String(val)) ?? q.options?.find((o) => o.value === val)?.colors ?? [];
          return (
            <div key={i} className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium text-slate-700">{paletteLabel(answers, String(val))}</span>
              <div className="flex gap-1">
                {colors.map((hex) => (
                  <span key={hex} className="h-5 w-5 rounded border border-slate-200" style={{ background: hex }} title={hex} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // Any options-backed multi value -> chips of labels.
  if (Array.isArray(value)) {
    const items = value.map((v) => (q?.options ? optionLabel(q.options, String(v)) : String(v))).filter(Boolean);
    if (items.length === 0) return <span className="text-slate-400">Not provided</span>;
    // URLs read better as a stacked list.
    if (q?.type === "url") {
      return (
        <ul className="space-y-0.5">
          {items.map((t, i) => (
            <li key={i} className="text-sm text-slate-700">{t}</li>
          ))}
        </ul>
      );
    }
    return <Chips items={items} />;
  }

  if (typeof value === "number") {
    return <span className="text-sm text-slate-700">{value}</span>;
  }

  const str = String(value ?? "").trim();
  if (!str) return <span className="text-slate-400">Not provided</span>;

  // Font choice: resolve to the answer-generated font family.
  if (q?.type === "font-choice") {
    const fam = fontFamilyFor(str);
    const label = fontLabelFor(answers, str);
    return (
      <span className="text-sm text-slate-700">
        {label}
        {fam && fam !== label ? <span className="text-slate-400"> ({fam})</span> : null}
      </span>
    );
  }

  // Single option value -> its label.
  if (q?.options) {
    const label = optionLabel(q.options, str);
    return <span className="text-sm font-medium text-slate-700">{label}</span>;
  }

  return <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{str}</p>;
}

function hasValue(value: unknown): boolean {
  if (Array.isArray(value)) return value.length > 0;
  if (value === null || value === undefined) return false;
  return String(value).trim().length > 0;
}

function SubmissionCard({ row }: { row: SubmissionRow }) {
  const answers = row.answers as Record<string, unknown>;
  const date = new Date(row.created_at).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });

  // Group answers by questionnaire section order; collect any extra keys after.
  const grouped: { title: string; items: { id: string; q?: QMeta; value: unknown }[] }[] = [];
  const usedKeys = new Set<string>();

  for (const section of questionnaireSections) {
    const items: { id: string; q?: QMeta; value: unknown }[] = [];
    for (const q of section.questions) {
      if (hasValue(answers[q.id])) {
        items.push({ id: q.id, q: Q_BY_ID.get(q.id), value: answers[q.id] });
        usedKeys.add(q.id);
      }
    }
    // Section confidence key.
    const confKey = `confidence_${section.id}`;
    if (hasValue(answers[confKey])) {
      items.push({ id: confKey, q: undefined, value: answers[confKey] });
      usedKeys.add(confKey);
    }
    if (items.length) grouped.push({ title: section.title, items });
  }

  // Any leftover keys not tied to a known section.
  const extras = Object.keys(answers).filter((k) => !usedKeys.has(k) && hasValue(answers[k]));
  if (extras.length) {
    grouped.push({
      title: "Other",
      items: extras.map((k) => ({ id: k, q: Q_BY_ID.get(k), value: answers[k] })),
    });
  }

  return (
    <article className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm ring-1 ring-slate-900/[0.02]">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white px-6 py-5">
        <div>
          <h2 className="text-xl font-bold text-slate-900">{row.respondent_name || "Anonymous"}</h2>
          <p className="mt-0.5 text-sm text-slate-500">
            {[row.respondent_role, row.company].filter(Boolean).join(" · ") || "No role/company provided"}
          </p>
        </div>
        <div className="text-right">
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-700">
            {row.part}
          </span>
          <p className="mt-1 text-xs text-slate-400">{date}</p>
        </div>
      </header>

      <section className="border-b border-slate-100 px-6 py-6">
        <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-indigo-500">Direction at a glance</p>
        <ResponseSummary answers={answers as Answers} company={row.company || undefined} />
      </section>

      {row.cursor_prompt ? (
        <section className="border-b border-slate-100 px-6 py-6">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-indigo-500">Cursor Prompt</p>
          <PromptBlock
            prompt={row.cursor_prompt}
            filename={`cursor-prompt-${(row.company || row.respondent_name || "brand").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}.md`}
          />
        </section>
      ) : (
        <section className="border-b border-slate-100 px-6 py-6">
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-slate-400">Cursor Prompt</p>
          <p className="text-sm text-slate-500">
            Not generated yet. Open this person&apos;s{" "}
            <Link href="/brief" className="font-medium text-indigo-600 hover:underline">creative brief</Link>{" "}
            to generate it, and it will be saved here automatically.
          </p>
        </section>
      )}

      <div className="divide-y divide-slate-100">
        {grouped.map((g) => (
          <section key={g.title} className="px-6 py-5">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-400">{g.title}</p>
            <dl className="space-y-4">
              {g.items.map(({ id, q, value }) => (
                <div key={id} className="grid gap-1 sm:grid-cols-[minmax(0,260px)_1fr] sm:gap-4">
                  <dt className="text-sm font-medium text-slate-500">{q?.label ?? prettifyKey(id)}</dt>
                  <dd>
                    <AnswerValue q={q} value={value} answers={answers as Answers} />
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>

      <footer className="flex items-center justify-end border-t border-slate-100 bg-slate-50/50 px-6 py-4">
        <DeleteResponseButton id={row.id} name={row.respondent_name || undefined} />
      </footer>
    </article>
  );
}

export default async function ResponsesPage() {
  let rows: SubmissionRow[] = [];
  let errorMsg = "";
  const configured = isDbConfigured();

  if (configured) {
    try {
      rows = await listSubmissions();
    } catch (e) {
      errorMsg = String(e);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-6 pb-24 pt-14">
      <header className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-500">Submissions</p>
          <h1 className="mt-1 text-4xl font-bold tracking-tight text-slate-900">Responses</h1>
          <p className="mt-2 text-base text-slate-500">
            Every questionnaire submission, formatted for easy reading.
          </p>
        </div>
        {rows.length > 0 && (
          <span className="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-600">
            {rows.length} {rows.length === 1 ? "response" : "responses"}
          </span>
        )}
      </header>

      {!configured ? (
        <div className="rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50/50 p-8 shadow-sm">
          <p className="text-lg font-semibold text-amber-900">Database not configured yet</p>
          <p className="mt-1 text-sm text-amber-700">
            Add a Neon connection string as <code>DATABASE_URL</code> to start collecting readable responses here.
          </p>
        </div>
      ) : errorMsg ? (
        <div className="rounded-3xl border border-rose-200 bg-rose-50 p-8 shadow-sm">
          <p className="text-lg font-semibold text-rose-900">Could not load responses</p>
          <p className="mt-1 break-words text-sm text-rose-700">{errorMsg}</p>
        </div>
      ) : rows.length === 0 ? (
        <div className="flex flex-col items-start gap-4 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-2xl">📭</span>
          <div>
            <p className="text-lg font-semibold text-slate-900">No responses yet</p>
            <p className="mt-1 text-sm text-slate-500">Completed questionnaires will appear here automatically.</p>
          </div>
          <Link href="/questionnaire" className="btn-primary inline-flex">
            Go to the questionnaire →
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {rows.map((row) => (
            <SubmissionCard key={row.id} row={row} />
          ))}
        </div>
      )}
    </div>
  );
}
