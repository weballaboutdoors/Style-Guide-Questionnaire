"use client";

import { Answers } from "@/lib/types";
import { deriveTheme, useGoogleFont } from "@/lib/theme";
import LivePreview from "./LivePreview";

/**
 * A Visual Direction Board for a single stored submission, derived from its
 * answers (same engine as the live preview and the AI brief). Renders a mini
 * website mockup, the color roles, and a typography specimen.
 */
export default function ResponseSummary({ answers, company }: { answers: Answers; company?: string }) {
  const theme = deriveTheme(answers);
  useGoogleFont(theme.fontFamily);

  const roles = [
    { label: "Background", hex: theme.pageBg },
    { label: "Header / Nav", hex: theme.navBg },
    { label: "Button / CTA", hex: theme.button },
    { label: "Text", hex: theme.text },
    { label: "Accent", hex: theme.accent },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      {/* Typography + color board */}
      <div className="space-y-5">
        <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-400">Typography</p>
          <p className="text-sm font-medium text-slate-500">{theme.fontFamily ?? "Default system font"}</p>
          <p style={{ fontFamily: theme.font }} className="mt-1 text-3xl font-bold leading-tight text-slate-900">
            {company?.trim() || "Brand"} headline
          </p>
          <p style={{ fontFamily: theme.font }} className="mt-1 text-sm leading-relaxed text-slate-600">
            The quick brown fox jumps over the lazy dog. 1234567890
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-400">Color Direction</p>
          <div className="mb-3 flex h-14 overflow-hidden rounded-xl shadow-sm">
            {roles.map((r) => (
              <div key={r.label} style={{ flex: 1, background: r.hex }} title={`${r.label} ${r.hex}`} />
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {roles.map((r) => (
              <div key={r.label} className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1">
                <span className="h-3.5 w-3.5 rounded-full border border-white shadow-sm" style={{ background: r.hex }} />
                <span className="text-xs font-medium text-slate-600">{r.label}</span>
                <code className="text-xs text-slate-400">{r.hex.toLowerCase()}</code>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Mini website mockup */}
      <div>
        <LivePreview answers={answers} company={company} heading="Direction Preview" note="Built from this submission" />
      </div>
    </div>
  );
}
