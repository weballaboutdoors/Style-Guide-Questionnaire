"use client";

import { useState } from "react";
import { Option, Question } from "@/lib/types";

type Value = string | string[] | number | Record<string, string>;

interface FieldProps {
  question: Question;
  value: Value | undefined;
  onChange: (value: Value) => void;
}

export function Field({ question, value, onChange }: FieldProps) {
  switch (question.type) {
    case "text":
      return (
        <input
          type="text"
          className="input"
          placeholder={question.placeholder}
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    case "textarea":
      return (
        <textarea
          className="input min-h-28 resize-y"
          placeholder={question.placeholder}
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    case "single":
      return <SingleChoice options={question.options ?? []} value={value as string} onChange={onChange} />;
    case "multi":
      return <MultiChoice options={question.options ?? []} value={(value as string[]) ?? []} onChange={onChange} />;
    case "slider":
      return (
        <Slider
          left={question.leftLabel ?? "Left"}
          right={question.rightLabel ?? "Right"}
          value={typeof value === "number" ? value : 50}
          onChange={onChange}
        />
      );
    case "rank":
      return (
        <RankList
          options={question.options ?? []}
          value={(value as string[]) ?? (question.options ?? []).map((o) => o.value)}
          onChange={onChange}
        />
      );
    case "color":
      return <ColorPicker value={(value as string[]) ?? []} onChange={onChange} />;
    case "url":
      return <UrlList count={question.count ?? 3} value={(value as string[]) ?? []} onChange={onChange} />;
    case "image-choice":
      return (
        <ImageChoiceField
          options={question.options ?? []}
          value={(value as string[]) ?? []}
          multi={false}
          onChange={onChange}
        />
      );
    case "palette-choice":
      return (
        <PaletteChoiceField
          options={question.options ?? []}
          value={(value as string[]) ?? []}
          onChange={onChange}
        />
      );
    case "font-choice":
      return (
        <FontChoiceField
          options={question.options ?? []}
          value={value as string}
          onChange={onChange}
        />
      );
  }
}

function SingleChoice({ options, value, onChange }: { options: Option[]; value?: string; onChange: (v: string) => void }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {options.map((o) => {
        const active = value === o.value;
        return (
          <button
            type="button"
            key={o.value}
            onClick={() => onChange(o.value)}
            className={`choice ${active ? "choice-active" : ""}`}
          >
            <span className="font-medium">{o.label}</span>
            {o.description && <span className="block text-sm text-slate-500">{o.description}</span>}
          </button>
        );
      })}
    </div>
  );
}

function MultiChoice({ options, value, onChange }: { options: Option[]; value: string[]; onChange: (v: string[]) => void }) {
  const toggle = (v: string) =>
    onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {options.map((o) => {
        const active = value.includes(o.value);
        return (
          <button
            type="button"
            key={o.value}
            onClick={() => toggle(o.value)}
            className={`choice flex items-center gap-3 ${active ? "choice-active" : ""}`}
          >
            <span className={`flex h-5 w-5 items-center justify-center rounded border ${active ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-300"}`}>
              {active ? "✓" : ""}
            </span>
            <span className="text-left">
              <span className="font-medium">{o.label}</span>
              {o.description && <span className="block text-sm text-slate-500">{o.description}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function Slider({ left, right, value, onChange }: { left: string; right: string; value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <input
        type="range"
        min={0}
        max={100}
        step={5}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-indigo-600"
      />
      <div className="mt-1 flex justify-between text-sm">
        <span className={value < 45 ? "font-semibold text-indigo-700" : "text-slate-500"}>{left}</span>
        <span className="text-slate-400">{value}</span>
        <span className={value > 55 ? "font-semibold text-indigo-700" : "text-slate-500"}>{right}</span>
      </div>
    </div>
  );
}

function RankList({ options, value, onChange }: { options: Option[]; value: string[]; onChange: (v: string[]) => void }) {
  const labels = Object.fromEntries(options.map((o) => [o.value, o.label]));
  const order = value.length === options.length ? value : options.map((o) => o.value);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const move = (from: number, to: number) => {
    if (to < 0 || to >= order.length) return;
    const next = [...order];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };

  return (
    <ol className="space-y-2">
      {order.map((val, i) => (
        <li
          key={val}
          draggable
          onDragStart={() => setDragIndex(i)}
          onDragOver={(e) => e.preventDefault()}
          onDrop={() => {
            if (dragIndex !== null) move(dragIndex, i);
            setDragIndex(null);
          }}
          className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5 shadow-sm"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
            {i + 1}
          </span>
          <span className="flex-1 font-medium">{labels[val] ?? val}</span>
          <span className="text-slate-300 cursor-grab select-none" aria-hidden>⠿</span>
          <span className="flex flex-col">
            <button type="button" onClick={() => move(i, i - 1)} className="px-1 text-slate-400 hover:text-indigo-600" aria-label="Move up">▲</button>
            <button type="button" onClick={() => move(i, i + 1)} className="px-1 text-slate-400 hover:text-indigo-600" aria-label="Move down">▼</button>
          </span>
        </li>
      ))}
    </ol>
  );
}

function ColorPicker({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const colors = value.length ? value : ["#4f46e5"];
  const update = (i: number, hex: string) => {
    const next = [...colors];
    next[i] = hex;
    onChange(next);
  };
  return (
    <div className="flex flex-wrap items-center gap-3">
      {colors.map((c, i) => (
        <div key={i} className="flex flex-col items-center gap-1">
          <input
            type="color"
            value={c}
            onChange={(e) => update(i, e.target.value)}
            className="h-12 w-12 cursor-pointer rounded-lg border border-slate-300"
          />
          <span className="text-xs text-slate-500">{c}</span>
          {colors.length > 1 && (
            <button type="button" className="text-xs text-rose-500" onClick={() => onChange(colors.filter((_, x) => x !== i))}>
              remove
            </button>
          )}
        </div>
      ))}
      <button type="button" className="btn-ghost h-12" onClick={() => onChange([...colors, "#64748b"])}>
        + Add color
      </button>
    </div>
  );
}

function UrlList({ count, value, onChange }: { count: number; value: string[]; onChange: (v: string[]) => void }) {
  const urls = Array.from({ length: count }, (_, i) => value[i] ?? "");
  const update = (i: number, v: string) => {
    const next = [...urls];
    next[i] = v;
    onChange(next);
  };
  return (
    <div className="space-y-2">
      {urls.map((u, i) => (
        <input
          key={i}
          type="url"
          inputMode="url"
          placeholder={`https://example-${i + 1}.com`}
          className="input"
          value={u}
          onChange={(e) => update(i, e.target.value)}
        />
      ))}
    </div>
  );
}

// ── CSS-based mini website mockups ────────────────────────────────────────────

const MOCKUP_CONFIGS: Record<string, {
  bg: string; nav: string; hero: string; heroText: string;
  sub: string; btn: string; btnText: string; lineLight: string; lineDark: string;
  font: string;
}> = {
  minimal: {
    bg: "#ffffff", nav: "#f8fafc", hero: "#ffffff", heroText: "#0f172a",
    sub: "#94a3b8", btn: "#4f46e5", btnText: "#ffffff",
    lineLight: "#e2e8f0", lineDark: "#cbd5e1", font: "system-ui",
  },
  bold: {
    bg: "#0f172a", nav: "#1e293b", hero: "#0f172a", heroText: "#ffffff",
    sub: "#94a3b8", btn: "#6366f1", btnText: "#ffffff",
    lineLight: "#334155", lineDark: "#475569", font: "system-ui",
  },
  classic: {
    bg: "#fdf8f0", nav: "#1e3a5f", hero: "#fdf8f0", heroText: "#1e3a5f",
    sub: "#6b7280", btn: "#1e3a5f", btnText: "#ffffff",
    lineLight: "#e8e0d4", lineDark: "#d4c9b8", font: "Georgia, serif",
  },
  techy: {
    bg: "#0a0e1a", nav: "#111827", hero: "#0a0e1a", heroText: "#e2e8f0",
    sub: "#22d3ee", btn: "#22d3ee", btnText: "#0a0e1a",
    lineLight: "#1f2937", lineDark: "#374151", font: "monospace",
  },
  warm: {
    bg: "#fffbf5", nav: "#f97316", hero: "#fffbf5", heroText: "#431407",
    sub: "#9a3412", btn: "#f97316", btnText: "#ffffff",
    lineLight: "#fed7aa", lineDark: "#fdba74", font: "system-ui",
  },
  industrial: {
    bg: "#1c1917", nav: "#292524", hero: "#1c1917", heroText: "#e7e5e4",
    sub: "#78716c", btn: "#dc2626", btnText: "#ffffff",
    lineLight: "#44403c", lineDark: "#57534e", font: "monospace",
  },
};

function StyleMockup({ style }: { style: string }) {
  const c = MOCKUP_CONFIGS[style] ?? MOCKUP_CONFIGS.minimal;
  return (
    <div style={{ background: c.bg, borderRadius: 6, overflow: "hidden", width: "100%", aspectRatio: "4/3", fontSize: 0 }}>
      {/* Nav bar */}
      <div style={{ background: c.nav, height: "14%", display: "flex", alignItems: "center", padding: "0 10px", gap: 5 }}>
        <div style={{ width: 8, height: 8, borderRadius: "50%", background: c.btn }} />
        <div style={{ flex: 1, height: 4, borderRadius: 2, background: c.lineLight }} />
        <div style={{ width: "22%", height: 4, borderRadius: 2, background: c.btn, opacity: 0.8 }} />
      </div>
      {/* Hero */}
      <div style={{ padding: "10px 10px 6px", background: c.hero }}>
        <div style={{ height: 10, width: "70%", borderRadius: 2, background: c.heroText, marginBottom: 5, fontFamily: c.font }} />
        <div style={{ height: 5, width: "90%", borderRadius: 2, background: c.sub, marginBottom: 3 }} />
        <div style={{ height: 5, width: "75%", borderRadius: 2, background: c.sub, marginBottom: 8 }} />
        <div style={{ height: 12, width: "28%", borderRadius: 4, background: c.btn }} />
      </div>
      {/* Content cards */}
      <div style={{ display: "flex", gap: 4, padding: "6px 10px" }}>
        {[0.9, 0.7, 0.8].map((w, i) => (
          <div key={i} style={{ flex: 1, background: c.lineLight, borderRadius: 4, padding: 5 }}>
            <div style={{ height: 4, width: `${w * 100}%`, borderRadius: 2, background: c.lineDark, marginBottom: 3 }} />
            <div style={{ height: 3, width: "100%", borderRadius: 2, background: c.lineLight }} />
            <div style={{ height: 3, width: "80%", borderRadius: 2, background: c.lineLight, marginTop: 2 }} />
          </div>
        ))}
      </div>
    </div>
  );
}

function ImageChoiceField({
  options, value, multi = true, onChange,
}: {
  options: Option[]; value: string[]; multi?: boolean; onChange: (v: Value) => void;
}) {
  const toggle = (v: string) => {
    if (multi) {
      const next = value.includes(v) ? value.filter((x) => x !== v) : [...value, v];
      onChange(next);
    } else {
      onChange(value[0] === v ? [] : [v]);
    }
  };
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {options.map((o) => {
        const active = value.includes(o.value);
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => toggle(o.value)}
            className={`group relative flex flex-col overflow-hidden rounded-xl border-2 text-left transition-all ${
              active ? "border-indigo-600 shadow-md shadow-indigo-100" : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <StyleMockup style={o.value} />
            <div className={`px-3 py-2 ${active ? "bg-indigo-50" : "bg-white"}`}>
              <span className={`text-sm font-semibold ${active ? "text-indigo-700" : "text-slate-800"}`}>
                {o.label}
              </span>
              {o.description && <span className="block text-xs text-slate-500">{o.description}</span>}
            </div>
            {active && (
              <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-xs text-white">✓</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// ── Palette choice ─────────────────────────────────────────────────────────────

function PaletteChoiceField({
  options, value, onChange,
}: {
  options: Option[]; value: string[]; onChange: (v: Value) => void;
}) {
  const toggle = (v: string) => {
    const next = value.includes(v) ? value.filter((x) => x !== v) : [...value, v];
    onChange(next);
  };
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {options.map((o) => {
        const active = value.includes(o.value);
        const colors = o.colors ?? [];
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => toggle(o.value)}
            className={`flex items-center gap-3 rounded-xl border-2 p-3 text-left transition-all ${
              active ? "border-indigo-600 bg-indigo-50" : "border-slate-200 bg-white hover:border-slate-300"
            }`}
          >
            {/* Swatch strip */}
            <div className="flex shrink-0 overflow-hidden rounded-lg" style={{ width: 80, height: 36 }}>
              {colors.map((hex, i) => (
                <div key={i} style={{ flex: 1, background: hex }} />
              ))}
            </div>
            <div className="min-w-0 flex-1">
              <span className={`block text-sm font-semibold ${active ? "text-indigo-700" : "text-slate-800"}`}>
                {o.label}
              </span>
              <span className="block truncate text-xs text-slate-500">{colors.join("  ")}</span>
            </div>
            {active && (
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs text-white">✓</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// ── Font choice ───────────────────────────────────────────────────────────────

const FONT_LOAD_CACHE = new Set<string>();

function FontChoiceField({
  options, value, onChange,
}: {
  options: Option[]; value?: string; onChange: (v: Value) => void;
}) {
  // Load all Google Fonts used by this question on mount
  if (typeof window !== "undefined") {
    const families = options
      .map((o) => o.fontFamily)
      .filter((f): f is string => !!f && !FONT_LOAD_CACHE.has(f));
    if (families.length) {
      const url =
        "https://fonts.googleapis.com/css2?family=" +
        families.map((f) => f.replace(/ /g, "+") + ":wght@400;700").join("&family=") +
        "&display=swap";
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = url;
      document.head.appendChild(link);
      families.forEach((f) => FONT_LOAD_CACHE.add(f));
    }
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {options.map((o) => {
        const active = value === o.value;
        const font = o.fontFamily ?? "system-ui";
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={`flex flex-col rounded-xl border-2 p-4 text-left transition-all ${
              active ? "border-indigo-600 bg-indigo-50 shadow-md shadow-indigo-100" : "border-slate-200 bg-white hover:border-slate-300"
            }`}
          >
            <span
              style={{ fontFamily: font, lineHeight: 1.2 }}
              className="mb-2 text-2xl font-bold text-slate-900"
            >
              Aa
            </span>
            <span
              style={{ fontFamily: font }}
              className="mb-3 text-sm text-slate-700"
            >
              The quick brown fox jumps over the lazy dog.
            </span>
            <span className={`text-xs font-semibold uppercase tracking-wider ${active ? "text-indigo-600" : "text-slate-500"}`}>
              {o.label}
            </span>
            {o.description && (
              <span className="mt-0.5 text-xs text-slate-400">{o.description}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function Confidence({ value, onChange }: { value?: string; onChange: (v: string) => void }) {
  const opts = [
    { value: "very", label: "Very confident" },
    { value: "somewhat", label: "Somewhat confident" },
    { value: "unsure", label: "Unsure" },
  ];
  return (
    <div className="mt-6 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4">
      <p className="mb-2 text-sm font-medium text-slate-600">How confident are you in this section&apos;s answers?</p>
      <div className="flex flex-wrap gap-2">
        {opts.map((o) => (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={`rounded-full border px-3 py-1.5 text-sm ${value === o.value ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-300 bg-white text-slate-600 hover:border-indigo-400"}`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
