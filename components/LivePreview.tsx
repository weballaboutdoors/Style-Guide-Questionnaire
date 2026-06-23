"use client";

import { Answers } from "@/lib/types";
import { asArray, deriveTheme, lum, readableOn, useGoogleFont } from "@/lib/theme";
import { fontFamilyFor } from "@/lib/generate";

export default function LivePreview({
  answers,
  company,
  heading = "Live Preview",
  note = "Updates as you choose",
}: {
  answers: Answers;
  company?: string;
  heading?: string;
  note?: string;
}) {
  const theme = deriveTheme(answers);
  const family = fontFamilyFor(asArray(answers.type_category)[0] ?? "");
  useGoogleFont(family);

  // Card surface: a subtle tint over the page background.
  const surface = lum(theme.pageBg) > 0.6 ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.08)";

  const brand = company?.trim() || "Your Company";
  const words = (typeof answers.three_words === "string" ? answers.three_words : "")
    .split(/[,/]/)
    .map((w) => w.trim())
    .filter(Boolean)
    .slice(0, 3);

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">{heading}</p>
        {note && <p className="text-xs text-slate-400">{note}</p>}
      </div>

      {/* Browser frame */}
      <div className="overflow-hidden rounded-xl border border-slate-200 shadow-sm">
        {/* Title bar */}
        <div className="flex items-center gap-1.5 border-b border-slate-200 bg-slate-100 px-3 py-2">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          <span className="ml-2 flex-1 truncate rounded bg-white px-2 py-0.5 text-[10px] text-slate-400">
            {brand.toLowerCase().replace(/\s+/g, "")}.com
          </span>
        </div>

        {/* Website body */}
        <div style={{ background: theme.pageBg, fontFamily: theme.font }}>
          {/* Nav — Header / Nav color */}
          <div style={{ background: theme.navBg }} className="flex items-center gap-2 px-4 py-3">
            <div
              className="flex h-5 w-5 items-center justify-center text-xs font-bold"
              style={{ background: theme.accent, color: readableOn(theme.accent), borderRadius: theme.radius / 2 }}
            >
              {brand.charAt(0).toUpperCase()}
            </div>
            <span style={{ color: theme.navText }} className="text-sm font-bold">{brand}</span>
            <div className="ml-auto flex items-center gap-3">
              {[0, 1, 2].map((i) => (
                <span key={i} style={{ background: theme.navText, opacity: 0.4 }} className="h-1.5 w-7 rounded-full" />
              ))}
              {/* Quote = Button color */}
              <span
                style={{ background: theme.button, color: theme.buttonText, borderRadius: theme.radius / 2 }}
                className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide"
              >
                Quote
              </span>
            </div>
          </div>

          {/* Hero — Background color */}
          <div className="px-5 pb-7 pt-5">
            {words.length > 0 && (
              <div className="mb-2 flex flex-wrap gap-1.5">
                {words.map((w) => (
                  <span
                    key={w}
                    style={{ color: theme.accent, border: `1px solid ${theme.accent}` }}
                    className="rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider"
                  >
                    {w}
                  </span>
                ))}
              </div>
            )}
            <div style={{ color: theme.heroText }} className="text-2xl font-extrabold leading-tight">
              Built for the work<br />that matters most.
            </div>
            <p style={{ color: theme.heroText, opacity: 0.7 }} className="mt-2 text-xs leading-relaxed">
              Everything your team needs, organized and ready. Find it fast and get moving.
            </p>
            <div className="mt-4 flex gap-2">
              {/* Primary = Button color */}
              <span
                style={{ background: theme.button, color: theme.buttonText, borderRadius: theme.radius / 2 }}
                className="px-3 py-2 text-[11px] font-bold uppercase tracking-wide"
              >
                Get Started
              </span>
              <span
                style={{ border: `1px solid ${theme.heroText}`, color: theme.heroText, borderRadius: theme.radius / 2, opacity: 0.85 }}
                className="px-3 py-2 text-[11px] font-bold uppercase tracking-wide"
              >
                Learn More
              </span>
            </div>
          </div>

          {/* Cards */}
          <div className="grid grid-cols-3 gap-2 px-4 py-4">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                style={{ background: surface, borderRadius: theme.radius }}
                className="p-2.5"
              >
                {/* card image = Accent color */}
                <div style={{ background: theme.accent, opacity: 0.9, borderRadius: theme.radius / 2 }} className="mb-2 h-8 w-full" />
                {/* text bars = Text color */}
                <div style={{ background: theme.text, opacity: 0.85 }} className="mb-1 h-1.5 w-4/5 rounded-full" />
                <div style={{ background: theme.text, opacity: 0.45 }} className="h-1.5 w-3/5 rounded-full" />
              </div>
            ))}
          </div>

          {/* Footer — Header / Nav color */}
          <div style={{ background: theme.navBg }} className="flex items-center justify-between px-4 py-3">
            <span style={{ color: theme.navText, opacity: 0.7 }} className="text-[10px]">© {brand}</span>
            <div className="flex gap-2">
              {[0, 1, 2].map((i) => (
                <span key={i} style={{ background: theme.navText, opacity: 0.4 }} className="h-1.5 w-1.5 rounded-full" />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Status chips */}
      <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
        <span className={`rounded-full px-2 py-1 ${theme.hasColor ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-400"}`}>
          {theme.hasColor ? "✓ Colors" : "Colors pending"}
        </span>
        <span className={`rounded-full px-2 py-1 ${theme.hasFont ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-400"}`}>
          {theme.hasFont ? "✓ Typography" : "Typography pending"}
        </span>
      </div>
    </div>
  );
}
