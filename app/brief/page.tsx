"use client";

import { useEffect, useState } from "react";
import { useCompletion } from "@ai-sdk/react";
import Link from "next/link";
import { Answers } from "@/lib/types";

/** Parse the streamed text into named sections using === delimiters */
function parseSections(text: string): { title: string; body: string }[] {
  const parts = text.split(/^===\s*/m).filter(Boolean);
  return parts.map((p) => {
    const newline = p.indexOf("\n");
    if (newline === -1) return { title: p.trim(), body: "" };
    return { title: p.slice(0, newline).trim(), body: p.slice(newline + 1).trim() };
  });
}

/** Extract all unique hex codes from the full completion */
function extractAllHex(text: string): string[] {
  return [...new Set(text.match(/#[0-9A-Fa-f]{6}/gi) ?? [])].slice(0, 8);
}

/** Extract font names mentioned in the typography section */
function extractFonts(text: string): { heading: string | null; body: string | null } {
  const section = text.match(/=== TYPOGRAPHY[^\n]*\n([\s\S]*?)(?===|$)/i)?.[1] ?? "";
  const headingMatch = section.match(/[Hh]eading\s+font[^:]*:\s*([A-Z][^,\n–—]+)/);
  const bodyMatch = section.match(/[Bb]ody\s+font[^:]*:\s*([A-Z][^,\n–—]+)/);
  const clean = (s: string | undefined) =>
    s?.replace(/[^a-zA-Z0-9 ]/g, "").trim().split(/\s{2,}/)[0] ?? null;
  return { heading: clean(headingMatch?.[1]), body: clean(bodyMatch?.[1]) };
}

/** Visual Direction Board shown once the brief is complete */
function DirectionBoard({ completion }: { completion: string }) {
  const hexes = extractAllHex(completion);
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
    <div className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-6 py-4">
        <h2 className="text-sm font-bold uppercase tracking-widest text-indigo-600">Visual Direction Board</h2>
        <p className="mt-0.5 text-xs text-slate-500">Extracted from your AI brief — share with your designer</p>
      </div>

      <div className="grid divide-y divide-slate-100 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
        {/* Color palette strip */}
        {hexes.length > 0 && (
          <div className="p-5">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Color Palette</p>
            {/* Full-width palette bar */}
            <div className="mb-3 flex h-12 overflow-hidden rounded-lg shadow-sm">
              {hexes.map((hex) => (
                <div key={hex} style={{ flex: 1, background: hex }} title={hex} />
              ))}
            </div>
            {/* Individual swatches with codes */}
            <div className="flex flex-wrap gap-2">
              {hexes.map((hex) => (
                <div key={hex} className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2 py-1">
                  <span className="h-3 w-3 rounded-full border border-white shadow-sm" style={{ background: hex }} />
                  <code className="text-xs text-slate-600">{hex.toLowerCase()}</code>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Typography preview */}
        {fontFamilies.length > 0 && (
          <div className="p-5">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Typography</p>
            <div className="space-y-3">
              {fonts.heading && (
                <div>
                  <p className="mb-0.5 text-xs text-slate-400">Heading — {fonts.heading}</p>
                  <p style={{ fontFamily: fonts.heading }} className="text-2xl font-bold leading-tight text-slate-900">
                    The Brand Story
                  </p>
                </div>
              )}
              {fonts.body && (
                <div>
                  <p className="mb-0.5 text-xs text-slate-400">Body — {fonts.body}</p>
                  <p style={{ fontFamily: fonts.body }} className="text-sm leading-relaxed text-slate-600">
                    Clear, confident communication that builds trust with every visitor who lands on your site.
                  </p>
                </div>
              )}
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

function SectionIcon({ title }: { title: string }) {
  const icons: Record<string, string> = {
    "EXECUTIVE SUMMARY": "📋",
    "BRAND PERSONALITY PROFILE": "🧭",
    "COLOR PALETTE": "🎨",
    "TYPOGRAPHY SYSTEM": "🔤",
    "IMAGERY & PHOTOGRAPHY DIRECTION": "📷",
    "DESIGN PRINCIPLES": "📐",
    "UI COMPONENT DIRECTION": "🧩",
    "HOMEPAGE STRATEGY": "🏠",
    "COMPETITIVE POSITIONING NOTE": "🏆",
    "WHAT TO AVOID": "🚫",
  };
  return <span>{icons[title] ?? "◆"}</span>;
}

function BriefSection({ title, body, index }: { title: string; body: string; index: number }) {
  const lines = normalizeBody(body).split("\n").filter(Boolean);
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <span className="text-xl"><SectionIcon title={title} /></span>
        <h3 className="text-sm font-bold uppercase tracking-widest text-indigo-600">{title}</h3>
        <span className="ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">{index + 1}</span>
      </div>
      <div className="space-y-2.5 text-sm leading-relaxed text-slate-700">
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
    </div>
  );
}

export default function BriefPage() {
  const [answers, setAnswers] = useState<Answers | null>(null);
  const [hasAnswers, setHasAnswers] = useState(false);
  const [respondentName, setRespondentName] = useState("");

  useEffect(() => {
    try {
      // Prefer the post-submit snapshot; fall back to in-progress wizard state.
      const raw =
        localStorage.getItem("sgq:brief-ready") ||
        localStorage.getItem("sgq:questionnaire");
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved.answers && Object.keys(saved.answers).length > 0) {
          setAnswers(saved.answers);
          setRespondentName(saved.respondent?.respondentName ?? "");
          setHasAnswers(true);
        }
      }
    } catch {
      /* ignore */
    }
  }, []);

  const flatAnswers = answers
    ? Object.fromEntries(
        Object.entries(answers).map(([k, v]) => [
          k,
          Array.isArray(v) ? v.join(", ") : String(v ?? ""),
        ])
      )
    : {};

  const { completion, complete, isLoading, error } = useCompletion({
    api: "/api/brief",
    streamProtocol: "text",
  });

  const isStreaming = isLoading;
  const isDone = !isLoading && completion.length > 0;

  const sections = parseSections(completion);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState("");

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

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-widest text-indigo-600">Part 3</span>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
          AI Style Guide &amp; Creative Brief
        </h1>
        <p className="mt-2 text-slate-500">
          Generated from your questionnaire answers. Takes about 30–45 seconds.
        </p>
      </div>

      {!hasAnswers ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
          <p className="font-medium text-amber-800">No questionnaire answers found</p>
          <p className="mt-1 text-sm text-amber-700">
            Complete Part 1 first — your answers are saved in this browser automatically.
          </p>
          <Link href="/questionnaire" className="btn-primary mt-4 inline-flex">
            Go to Part 1 →
          </Link>
        </div>
      ) : (
        <>
          {/* Respondent + generate button */}
          {!isDone && (
            <div className="mb-8 flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div>
                <p className="font-medium text-slate-900">
                  {respondentName ? `${respondentName}'s answers` : "Questionnaire answers loaded"}
                </p>
                <p className="text-sm text-slate-500">
                  {Object.keys(flatAnswers).length} responses from Part 1
                </p>
              </div>
              <button
                onClick={generate}
                disabled={isStreaming}
                className="btn-primary disabled:opacity-50"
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
          )}

          {/* Streaming progress indicator */}
          {isStreaming && sections.length === 0 && (
            <div className="mb-6 flex items-center gap-3 text-sm text-slate-500">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
              Thinking through your brand...
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="mb-6 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
              {error.message.includes("AI_GATEWAY_API_KEY") || error.message.includes("401")
                ? "API key not configured. Add AI_GATEWAY_API_KEY to .env.local and restart the dev server."
                : `Error: ${error.message}`}
            </div>
          )}

          {/* Rendered sections */}
          {sections.length > 0 && (
            <div className="space-y-4">
              {isDone && <DirectionBoard completion={completion} />}
              {sections.map((s, i) => (
                <BriefSection key={i} title={s.title} body={s.body} index={i} />
              ))}
              {isStreaming && (
                <div className="flex items-center gap-2 py-2 text-sm text-slate-400">
                  <span className="h-3 w-3 animate-pulse rounded-full bg-indigo-400" />
                  Writing...
                </div>
              )}
            </div>
          )}

          {/* Action bar — visible as soon as any sections are rendered */}
          {sections.length > 0 && (
            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-6">
              <button onClick={generate} disabled={isStreaming} className="btn-ghost disabled:opacity-40">
                {isStreaming ? "Generating..." : "Regenerate"}
              </button>
              <button
                onClick={downloadPDF}
                disabled={pdfLoading || isStreaming}
                className="btn-primary disabled:opacity-50"
              >
                {pdfLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Building PDF...
                  </span>
                ) : isStreaming ? (
                  "Download PDF (wait for completion)"
                ) : (
                  "Download PDF"
                )}
              </button>
              {pdfError && <p className="text-sm text-rose-600">{pdfError}</p>}
              <Link href="/" className="ml-auto text-sm text-slate-400 hover:text-slate-600">
                Back to start
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
}
