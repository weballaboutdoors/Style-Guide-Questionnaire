"use client";

import { useEffect, useRef, useState } from "react";
import { useCompletion } from "@ai-sdk/react";
import Link from "next/link";
import { Answers } from "@/lib/types";
import { useHeaderActions } from "@/components/HeaderActions";
import { PALETTE_ROLES } from "@/components/Fields";
import { questionnaireSections } from "@/lib/questions";
import PageMockups, { describeMockups } from "@/components/PageMockups";

/** Lookup of palette-direction slug -> { label, hex colors } from the questionnaire. */
const PALETTE_DIR_OPTIONS: Record<string, { label: string; colors: string[] }> = (() => {
  const map: Record<string, { label: string; colors: string[] }> = {};
  for (const section of questionnaireSections) {
    const q = section.questions.find((q) => q.id === "color_palette_direction");
    if (q?.options) {
      for (const o of q.options) map[o.value] = { label: o.label, colors: o.colors ?? [] };
    }
  }
  return map;
})();

/** Lookup of type_category slug -> { label, fontFamily } from the questionnaire. */
const TYPE_OPTIONS: Record<string, { label: string; fontFamily: string }> = (() => {
  const map: Record<string, { label: string; fontFamily: string }> = {};
  for (const section of questionnaireSections) {
    const q = section.questions.find((q) => q.id === "type_category");
    if (q?.options) {
      for (const o of q.options) map[o.value] = { label: o.label, fontFamily: o.fontFamily ?? "" };
    }
  }
  return map;
})();

function toList(v: Answers[string] | undefined): string[] {
  if (Array.isArray(v)) return v.map(String);
  if (typeof v === "string" && v) return [v];
  return [];
}

/** Parse the streamed text into named sections using === delimiters */
function parseSections(text: string): { title: string; body: string }[] {
  const parts = text.split(/^===\s*/m).filter(Boolean);
  return parts.map((p) => {
    const newline = p.indexOf("\n");
    if (newline === -1) return { title: p.trim(), body: "" };
    return { title: p.slice(0, newline).trim(), body: p.slice(newline + 1).trim() };
  });
}

/** Extract all unique hex codes from the full completion (last-resort fallback) */
function extractAllHex(text: string): string[] {
  return [...new Set(text.match(/#[0-9A-Fa-f]{6}/gi) ?? [])].slice(0, 8);
}

/**
 * Parse the COLOR PALETTE section into ordered brand colors, using the brief's
 * own labels/usage. Skips any line that mentions "avoid" so the color the brief
 * warns against never becomes a brand token. Falls back to raw hex extraction.
 */
function extractPalette(text: string): { name: string; hex: string; usage: string }[] {
  const section = text.match(/===\s*COLOR PALETTE[^\n]*\n([\s\S]*?)(?:\n===|$)/i)?.[1] ?? "";
  const out: { name: string; hex: string; usage: string }[] = [];
  const seen = new Set<string>();
  for (const raw of section.split("\n")) {
    const line = raw.replace(/\*\*/g, "").trim();
    if (!line || /avoid/i.test(line)) continue;
    // Matches "Forest Green Primary (#14532d): primary brand color..."
    const m = line.match(/^[-•*\d.\s]*([A-Za-z][A-Za-z0-9 /&'-]+?)\s*\((#[0-9A-Fa-f]{6})\)\s*:?\s*(.*)$/);
    if (!m) continue;
    const hex = m[2].toLowerCase();
    if (seen.has(hex)) continue;
    seen.add(hex);
    out.push({ name: m[1].trim(), hex, usage: m[3].trim() });
  }
  if (out.length) return out.slice(0, 8);
  // Fallback: raw hexes (still skip none, but this path is rare).
  return extractAllHex(text).map((hex) => ({ name: "", hex: hex.toLowerCase(), usage: "" }));
}

/** Extract font names mentioned in the typography section */
function extractFonts(text: string): { heading: string | null; body: string | null } {
  const section = text.match(/===\s*TYPOGRAPHY[^\n]*\n([\s\S]*?)(?:\n===|$)/i)?.[1] ?? "";
  const headingMatch = section.match(/heading\s*font[^:]*:\s*([A-Za-z][^,\n.(–—]+)/i);
  const bodyMatch = section.match(/body\s*font[^:]*:\s*([A-Za-z][^,\n.(–—]+)/i);
  const clean = (s: string | undefined) =>
    s?.replace(/[^a-zA-Z0-9 ]/g, "").trim().split(/\s{2,}/)[0] ?? null;
  return { heading: clean(headingMatch?.[1]), body: clean(bodyMatch?.[1]) };
}

/** Visual Direction Board shown once the brief is complete */
function DirectionBoard({ completion }: { completion: string }) {
  const hexes = extractPalette(completion).map((c) => c.hex);
  const fonts = extractFonts(completion);
  const fontFamilies = [fonts.heading, fonts.body].filter(Boolean) as string[];

  // Load recommended fonts from Google Fonts
  useEffect(() => {
    if (!fontFamilies.length) return;
    const url =
      "https://fonts.googleapis.com/css2?family=" +
      fontFamilies.map((f) => f.trim().replace(/ /g, "+") + ":wght@400;700").join("&family=") +
      "&display=swap";
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = url;
    document.head.appendChild(link);
    return () => { try { document.head.removeChild(link); } catch { /* ignore */ } };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [completion]);

  if (!hexes.length && !fontFamilies.length) return null;

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm ring-1 ring-slate-900/[0.02]">
      <div className="flex items-center gap-3 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white px-6 py-5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 text-white shadow-sm">
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 3a9 9 0 100 18 2 2 0 002-2v-1a2 2 0 012-2h1a4 4 0 004-4 9 9 0 00-9-9z" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="7.5" cy="10.5" r="1" fill="currentColor" />
            <circle cx="12" cy="7.5" r="1" fill="currentColor" />
            <circle cx="16.5" cy="10.5" r="1" fill="currentColor" />
          </svg>
        </span>
        <div>
          <h2 className="text-base font-bold uppercase tracking-widest text-black">Visual Direction Board</h2>
          <p className="mt-0.5 text-sm text-black">Extracted from your AI brief. Share with your designer.</p>
        </div>
      </div>

      <div className="divide-y divide-slate-100">
        {/* Typography preview — the brand story sits on top */}
        {fontFamilies.length > 0 && (
          <div className="px-6 py-5">
            <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-black">Typography</p>
            <div className="space-y-4">
              {fonts.heading && (
                <div>
                  <p className="mb-1 text-sm text-black">Heading: {fonts.heading}</p>
                  <p style={{ fontFamily: fonts.heading }} className="text-4xl font-bold leading-tight text-black">
                    The Brand Story
                  </p>
                </div>
              )}
              {fonts.body && (
                <div>
                  <p className="mb-1 text-sm text-black">Body: {fonts.body}</p>
                  <p style={{ fontFamily: fonts.body }} className="max-w-3xl text-lg leading-relaxed text-black">
                    Clear, confident communication that builds trust with every visitor who lands on your site.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Color palette — dropped below the brand story */}
        {hexes.length > 0 && (
          <div className="px-6 py-5">
            <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-black">Color Palette</p>
            {/* Full-width palette bar */}
            <div className="mb-3 flex h-16 overflow-hidden rounded-xl shadow-sm">
              {hexes.map((hex) => (
                <div key={hex} style={{ flex: 1, background: hex }} title={hex} />
              ))}
            </div>
            {/* Individual swatches with codes */}
            <div className="flex flex-wrap gap-2">
              {hexes.map((hex) => (
                <div key={hex} className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1">
                  <span className="h-3.5 w-3.5 rounded-full border border-white shadow-sm" style={{ background: hex }} />
                  <code className="text-sm text-black">{hex.toLowerCase()}</code>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** Inline color swatch — splits on hex codes and renders chips */
function ColorLine({ text }: { text: string }) {
  const parts = text.split(/(#[0-9A-Fa-f]{6}|#[0-9A-Fa-f]{3})/g);
  return (
    <span className="break-words">
      {parts.map((p, i) =>
        /^#[0-9A-Fa-f]{3,6}$/.test(p) ? (
          <span key={i} className="inline-flex items-center gap-1 whitespace-nowrap">
            <span className="inline-block h-3.5 w-3.5 shrink-0 rounded-sm border border-slate-300" style={{ background: p }} />
            <code className="text-xs font-mono text-slate-600">{p}</code>
          </span>
        ) : (
          <span key={i}>{p}</span>
        )
      )}
    </span>
  );
}

/**
 * Pre-process the raw section body before splitting into lines:
 * 1. Join lines where a hex code is on its own line back onto the previous line
 *    so "Violet (\n#4f46e5\n)" becomes "Violet (#4f46e5)"
 * 2. Remove any remaining empty-paren artifacts "()" / "( )"
 */
function normalizeBody(body: string): string {
  return body
    // Pull a lone hex code up onto the line that ends with "(" or a word
    .replace(/\(\s*\n\s*(#[0-9A-Fa-f]{6}|#[0-9A-Fa-f]{3})\s*\n\s*\)/g, "($1)")
    // Pull a lone hex code up when it sits on its own line after any text
    .replace(/([^\n]+)\n\s*(#[0-9A-Fa-f]{6}|#[0-9A-Fa-f]{3})\s*\n/g, "$1 $2\n")
    // Remove empty parens
    .replace(/\(\s*\)/g, "")
    // Collapse runs of spaces
    .replace(/[ \t]{2,}/g, " ");
}

const TITLE_ACRONYMS = new Set(["ui", "ux", "ai", "cta", "seo"]);
function toTitleCase(s: string): string {
  return s
    .toLowerCase()
    .split(/\s+/)
    .map((w) => (TITLE_ACRONYMS.has(w) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");
}

function BriefSection({ title, body, index }: { title: string; body: string; index: number }) {
  const lines = normalizeBody(body).split("\n").filter(Boolean);
  return (
    <section className="scroll-mt-28">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-500">
          Section {index + 1}
        </p>
        <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">{toTitleCase(title)}</h2>
      </div>
      <div className="space-y-3 text-base leading-relaxed text-slate-700">
        {lines.map((line, i) => {
          const clean = line.replace(/\*\*/g, "").trim();

          if (/^[-•*]\s/.test(clean)) {
            return (
              <div key={i} className="flex items-baseline gap-2">
                <span className="mt-[0.4em] h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                <div className="min-w-0 flex-1">
                  <ColorLine text={clean.replace(/^[-•*]\s/, "")} />
                </div>
              </div>
            );
          }
          if (/^\d+\.\s/.test(clean)) {
            const match = clean.match(/^(\d+)\.\s(.*)/);
            if (match) {
              return (
                <div key={i} className="flex items-baseline gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">{match[1]}</span>
                  <div className="min-w-0 flex-1">
                    <ColorLine text={match[2]} />
                  </div>
                </div>
              );
            }
          }
          if (/^#{1,3}\s/.test(clean)) {
            return (
              <p key={i} className="font-semibold text-slate-900">
                <ColorLine text={clean.replace(/^#{1,3}\s/, "")} />
              </p>
            );
          }
          return (
            <p key={i} className="leading-relaxed">
              <ColorLine text={clean} />
            </p>
          );
        })}
      </div>
    </section>
  );
}

export default function BriefPage() {
  const [answers, setAnswers] = useState<Answers | null>(null);
  const [hasAnswers, setHasAnswers] = useState(false);
  const [respondentName, setRespondentName] = useState("");
  const [company, setCompany] = useState("");
  const [submissionId, setSubmissionId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw =
        localStorage.getItem("sgq:brief-ready") ||
        localStorage.getItem("sgq:questionnaire");
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved.answers && Object.keys(saved.answers).length > 0) {
          setAnswers(saved.answers);
          setRespondentName(saved.respondent?.respondentName ?? "");
          setCompany(saved.respondent?.company ?? "");
          setSubmissionId(saved.submissionId ?? null);
          setHasAnswers(true);
        }
      }
    } catch { /* ignore */ }
  }, []);

  const flatAnswers = (() => {
    if (!answers) return {} as Record<string, string>;
    const flat: Record<string, string> = Object.fromEntries(
      Object.entries(answers).map(([k, v]) => [
        k,
        Array.isArray(v) ? v.join(", ") : String(v ?? ""),
      ])
    );

    // Expand chosen palette direction slugs into their actual hex codes so the AI uses them.
    const dirs = toList(answers.color_palette_direction);
    if (dirs.length) {
      flat.color_palette_direction = dirs
        .map((d) => {
          const opt = PALETTE_DIR_OPTIONS[d];
          return opt ? `${opt.label} (${opt.colors.join(", ")})` : d;
        })
        .join("; ");
    }

    // Label the custom palette colors by the website role each one maps to.
    const custom = toList(answers.custom_palette).filter((c) => /^#[0-9A-Fa-f]{6}$/.test(c));
    if (custom.length) {
      flat.custom_palette = custom
        .map((hex, i) => `${PALETTE_ROLES[i] ?? `Color ${i + 1}`}: ${hex}`)
        .join(", ");
    }

    // Resolve the chosen typographic style into a concrete font family so the AI honors it.
    const typeKey = toList(answers.type_category)[0];
    if (typeKey && TYPE_OPTIONS[typeKey]) {
      const o = TYPE_OPTIONS[typeKey];
      flat.type_category = `${o.label} (font family: ${o.fontFamily})`;
    }

    // Make sure the company name (collected on the intro step) reaches the AI and the prompt.
    if (company.trim()) flat.company = company.trim();

    return flat;
  })();

  const { completion, complete, isLoading, error } = useCompletion({
    api: "/api/brief",
    streamProtocol: "text",
  });

  const isStreaming = isLoading;
  const isDone = !isLoading && completion.length > 0;

  const sections = parseSections(completion);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState("");
  const [showMockups, setShowMockups] = useState(false);
  const setHeaderActions = useHeaderActions();

  function generate() {
    complete("", { body: { answers: flatAnswers } });
  }

  async function downloadPDF() {
    setPdfLoading(true);
    setPdfError("");
    try {
      const res = await fetch("/api/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completion, respondentName, company: flatAnswers.company }),
      });
      if (!res.ok) throw new Error("PDF generation failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `style-guide-brief.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setPdfError(String(e));
    } finally {
      setPdfLoading(false);
    }
  }

  function buildCursorMarkdown(): string {
    const palette = extractPalette(completion);
    const hexes = palette.map((c) => c.hex);
    const fonts = extractFonts(completion);
    const company = flatAnswers.company || "this project";

    /** Slugify a brief color label into a Tailwind-friendly token key. */
    const tokenKey = (name: string, i: number) => {
      const slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      return slug || `color-${i + 1}`;
    };

    // Pull individual sections from the parsed brief
    const get = (title: string) =>
      sections.find((s) => s.title.toUpperCase().includes(title))?.body.trim() ?? "";

    const summary      = get("EXECUTIVE SUMMARY");
    const personality  = get("BRAND PERSONALITY");
    const paletteText  = get("COLOR PALETTE");
    const typography   = get("TYPOGRAPHY");
    const imagery      = get("IMAGERY");
    const principles   = get("DESIGN PRINCIPLES");
    const components   = get("UI COMPONENT");
    const homepage     = get("HOMEPAGE");
    const positioning  = get("COMPETITIVE");
    const avoid        = get("WHAT TO AVOID");

    // Build Tailwind color entries using the brief's own color labels + usage.
    const colorEntries = palette
      .map((c, i) => {
        const usage = c.usage ? `  // ${c.usage}` : "";
        return `        "${tokenKey(c.name, i)}": "${c.hex}",${usage}`;
      })
      .join("\n");

    // Build Tailwind font entries
    const fontFamilyEntries = [
      fonts.heading ? `        heading: ["${fonts.heading}", "Georgia", "serif"],` : null,
      fonts.body    ? `        body:    ["${fonts.body}", "system-ui", "sans-serif"],` : null,
    ].filter(Boolean).join("\n");

    const md = `# Cursor Implementation Prompt: ${company} Website Style Guide

> Paste this into a Cursor chat, use as your system prompt, or save as \`STYLE_GUIDE.md\` at the root of your project.
> Every design, component, and styling decision should align with this brief.

---

## Brand Overview

${summary}

---

## Design Tokens

### Color Palette

${palette.length
  ? palette.map((c) => `- **${c.name || c.hex}** (\`${c.hex}\`)${c.usage ? `: ${c.usage}` : ""}`).join("\n")
  : hexes.map((hex, i) => `- **Color ${i + 1}**: \`${hex}\``).join("\n")}

Raw palette guidance from the brief:
${paletteText}

### Typography

${fonts.heading ? `- **Heading font**: ${fonts.heading}` : ""}
${fonts.body    ? `- **Body font**: ${fonts.body}` : ""}

Full typography guidance:
${typography}

---

## Tailwind CSS Config

Add these tokens to your \`tailwind.config.ts\` (or \`tailwind.config.js\`):

\`\`\`ts
import type { Config } from "tailwindcss";

const config: Config = {
  theme: {
    extend: {
      colors: {
        brand: {
${colorEntries}
        },
      },
      fontFamily: {
${fontFamilyEntries}
      },
    },
  },
};

export default config;
\`\`\`

---

## Brand Personality

${personality}

---

## Design Principles

${principles}

---

## UI Component Direction

${components}

---

## Imagery and Photography Direction

${imagery}

---

## Homepage Strategy

${homepage}

---

${answers ? describeMockups(answers, flatAnswers.company) : ""}

---

## Competitive Positioning

${positioning}

---

## What to Avoid

${avoid}

---

## Implementation Rules for Cursor

When building any UI component for this project:

1. **Always reference the color tokens above**. Never hardcode hex values.
2. **Load Google Fonts** for \`${fonts.heading ?? "your heading font"}\` and \`${fonts.body ?? "your body font"}\` in your \`layout.tsx\` or \`_document.tsx\`.
3. **Check the "What to Avoid" section** before finalizing any component or layout decision.
4. **The brand personality profile is your design compass**. When in doubt, re-read it.
5. **Every CTA, button, and heading** should reflect the tone described in the Tone and Component Direction sections.
6. This brief was generated directly from executive leadership input and represents the approved design direction.
`;

    return md;
  }

  function downloadCursorPrompt() {
    const md = buildCursorMarkdown();
    const blob = new Blob([md], { type: "text/markdown" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href     = url;
    a.download = `cursor-style-guide-prompt.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Auto-save the generated brief + Cursor prompt back to the submission row so
  // they show up on /responses. Runs once per completed generation.
  const savedRef = useRef("");
  const [savedToResponses, setSavedToResponses] = useState(false);
  useEffect(() => {
    if (!isDone || !submissionId || !completion) return;
    if (savedRef.current === completion) return;
    savedRef.current = completion;
    const cursorPrompt = buildCursorMarkdown();
    fetch("/api/brief/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ submissionId, brief: completion, cursorPrompt }),
    })
      .then((r) => setSavedToResponses(r.ok))
      .catch(() => setSavedToResponses(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDone, submissionId, completion]);

  // Inject the brief's action buttons into the top nav bar.
  useEffect(() => {
    if (!hasAnswers || sections.length === 0) {
      setHeaderActions(null);
      return;
    }
    setHeaderActions(
      <>
        <button
          onClick={generate}
          disabled={isStreaming}
          className="rounded-full px-3 py-1.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-40"
        >
          {isStreaming ? "Generating…" : "Regenerate"}
        </button>
        <button
          onClick={downloadPDF}
          disabled={pdfLoading || isStreaming}
          className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-4 py-1.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
        >
          {pdfLoading ? (
            <>
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              PDF…
            </>
          ) : (
            "Download PDF"
          )}
        </button>
        <button
          onClick={downloadCursorPrompt}
          disabled={isStreaming || !isDone}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-40"
          title="Downloads a structured .md prompt ready to paste into Cursor"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 3v12M8 11l4 4 4-4M3 17v2a2 2 0 002 2h14a2 2 0 002-2v-2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Cursor Prompt
        </button>
      </>
    );
    return () => setHeaderActions(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasAnswers, sections.length, isStreaming, isDone, pdfLoading, completion]);

  return (
    <div className="relative">
      {/* Decorative gradient wash behind the hero */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-10 -z-10 h-80 bg-gradient-to-b from-indigo-100/70 via-violet-50/50 to-transparent blur-2xl"
      />

      <div className="mx-auto max-w-7xl px-6 pb-24 pt-14">
        <header className="mb-12 max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white/70 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-indigo-600 shadow-sm backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
            Part 2 · Creative Direction
          </span>
          <h1 className="mt-5 text-5xl font-bold leading-[1.05] tracking-tight text-slate-900">
            Your{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-500 bg-clip-text text-transparent">
              Style Guide
            </span>{" "}
            &amp; Creative Brief
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-slate-500">
            A complete design direction generated from your leadership&apos;s input: colors,
              typography, voice, and component guidance, ready to hand to a designer or developer.
          </p>
        </header>

      {!hasAnswers ? (
        <div className="flex flex-col items-start gap-4 rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50/50 p-8 shadow-sm">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-2xl">📝</span>
          <div>
            <p className="text-lg font-semibold text-amber-900">No questionnaire answers found</p>
            <p className="mt-1 text-sm text-amber-700">
              Complete Part 1 first. Your answers are saved in this browser automatically.
            </p>
          </div>
          <Link href="/questionnaire" className="btn-primary inline-flex">
            Go to Part 1 →
          </Link>
        </div>
      ) : (
        <>
          {/* Respondent + generate button */}
          {!isDone && (
            <div className="mb-10 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm ring-1 ring-slate-900/[0.02]">
              <div className="flex flex-col items-start justify-between gap-5 p-7 sm:flex-row sm:items-center">
                <div className="flex items-center gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 text-white shadow-sm">
                    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 3v4M3 5h4M6 17v4M4 19h4M13 3l2.5 6.5L22 12l-6.5 2.5L13 21l-2.5-6.5L4 12l6.5-2.5L13 3z" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <div>
                    <p className="text-base font-semibold text-slate-900">
                      {respondentName ? `${respondentName}'s answers` : "Questionnaire answers loaded"}
                    </p>
                    <p className="text-sm text-slate-500">
                      {Object.keys(flatAnswers).length} responses · ready to synthesize
                    </p>
                  </div>
                </div>
                <button
                  onClick={generate}
                  disabled={isStreaming}
                  className="btn-primary w-full shrink-0 disabled:opacity-50 sm:w-auto"
                >
                  {isStreaming ? (
                    <span className="flex items-center gap-2">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Generating...
                    </span>
                  ) : (
                    "Generate Style Guide"
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Streaming progress indicator */}
          {isStreaming && sections.length === 0 && (
            <div className="mb-6 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm font-medium text-slate-600 shadow-sm">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
              Thinking through your brand...
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="mb-6 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
              {error.message.includes("ANTHROPIC_API_KEY") || error.message.includes("401")
                ? "API key not configured. Add ANTHROPIC_API_KEY to .env.local and restart the dev server."
                : `Error: ${error.message}`}
            </div>
          )}

          {/* Rendered sections */}
          {sections.length > 0 && (
            <div className="space-y-8">
              {isDone && <DirectionBoard completion={completion} />}
              <div className="space-y-12">
                {sections.map((s, i) => (
                  <BriefSection key={i} title={s.title} body={s.body} index={i} />
                ))}
              </div>
              {isStreaming && (
                <div className="flex items-center gap-2 py-2 text-sm text-slate-400">
                  <span className="h-3 w-3 animate-pulse rounded-full bg-indigo-400" />
                  Writing...
                </div>
              )}
            </div>
          )}

          {pdfError && (
            <p className="mt-6 rounded-xl bg-rose-50 p-3 text-sm text-rose-600">{pdfError}</p>
          )}

          {/* Page mockups — themed from the answers, generated on demand */}
          {answers && isDone && (
            <section className="mt-16 border-t border-slate-200 pt-12">
              <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold uppercase tracking-widest text-indigo-500">Bonus</p>
                  <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Page Mockups</h2>
                  <p className="mt-2 text-base leading-relaxed text-slate-500">
                    Preview your Home, Category, and Product pages built in your chosen colors, font, and
                    layout density with placeholder copy. The structure and tokens are also folded into the Cursor prompt.
                  </p>
                </div>
                {!showMockups && (
                  <button
                    onClick={() => setShowMockups(true)}
                    className="inline-flex shrink-0 items-center gap-2 rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="3" width="18" height="18" rx="2" />
                      <path d="M3 9h18M9 21V9" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Generate Page Mockups
                  </button>
                )}
              </div>

              {showMockups && <PageMockups answers={answers} company={flatAnswers.company} />}
            </section>
          )}
        </>
      )}
      </div>
    </div>
  );
}
