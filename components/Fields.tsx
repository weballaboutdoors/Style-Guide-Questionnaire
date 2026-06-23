"use client";

import { useState, useEffect, useRef } from "react";
import { Answers, Option, Question } from "@/lib/types";
import { generatePalettes, generateFonts, randomThemedPalette } from "@/lib/generate";

type Value = string | string[] | number | Record<string, string>;

interface FieldProps {
  question: Question;
  value: Value | undefined;
  onChange: (value: Value) => void;
  /** All current answers, used to generate palette/font options on the fly. */
  answers?: Answers;
}

export function Field({ question, value, onChange, answers = {} }: FieldProps) {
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
    case "palette-generator":
      return <PaletteGenerator value={(value as string[]) ?? []} onChange={onChange} answers={answers} />;
    case "url":
      return <UrlList count={question.count ?? 3} value={(value as string[]) ?? []} onChange={onChange} />;
    case "image-choice":
      return (
        <ImageChoiceField
          options={question.options ?? []}
          value={(value as string[]) ?? []}
          multi={question.multi ?? false}
          onChange={onChange}
        />
      );
    case "palette-choice": {
      // Custom palettes generated from the brand answers, not a fixed list.
      const paletteOptions: Option[] = generatePalettes(answers).map((p) => ({
        value: p.value,
        label: p.label,
        colors: p.colors,
      }));
      return (
        <PaletteChoiceField
          options={paletteOptions.length ? paletteOptions : question.options ?? []}
          value={(value as string[]) ?? []}
          onChange={onChange}
        />
      );
    }
    case "font-choice": {
      // Font shortlist generated from the brand answers, not a fixed list.
      const fontOptions: Option[] = generateFonts(answers).map((f) => ({
        value: f.value,
        label: f.label,
        description: f.description,
        fontFamily: f.fontFamily,
      }));
      return (
        <FontChoiceField
          options={fontOptions.length ? fontOptions : question.options ?? []}
          value={value as string}
          onChange={onChange}
        />
      );
    }
    case "personality-pair":
      return (
        <PersonalityPairField
          left={question.leftLabel ?? "Left"}
          right={question.rightLabel ?? "Right"}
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
    <div>
      <p className="mb-2 text-xs text-slate-400">Click in priority order. Your first pick ranks highest.</p>
      <div className="grid gap-2 sm:grid-cols-2">
      {options.map((o) => {
        const rank = value.indexOf(o.value);
        const active = rank !== -1;
        return (
          <button
            type="button"
            key={o.value}
            onClick={() => toggle(o.value)}
            className={`choice flex items-center gap-3 ${active ? "choice-active" : ""}`}
          >
            <span className={`flex h-5 w-5 items-center justify-center rounded border text-xs font-bold ${active ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-300"}`}>
              {active ? rank + 1 : ""}
            </span>
            <span className="text-left">
              <span className="font-medium">{o.label}</span>
              {o.description && <span className="block text-sm text-slate-500">{o.description}</span>}
            </span>
          </button>
        );
      })}
      </div>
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

// ── Coolors-style palette generator ───────────────────────────────────────────

const PALETTE_SIZE = 5;

/** Each palette slot maps to a specific website element. */
export const PALETTE_ROLES = ["Background", "Header / Nav", "Button", "Text", "Accent"] as const;

function hslToHex(h: number, s: number, l: number): string {
  s /= 100;
  l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const color = l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

/** Generates a pleasant random color (controlled saturation + lightness). */
function randomNiceColor(): string {
  const h = Math.floor(Math.random() * 360);
  const s = 42 + Math.floor(Math.random() * 34); // 42–76%
  const l = 36 + Math.floor(Math.random() * 32); // 36–68%
  return hslToHex(h, s, l);
}

function randomPalette(): string[] {
  return Array.from({ length: PALETTE_SIZE }, randomNiceColor);
}

/** Black or white text for legibility over a given hex background. */
function readableOn(hex: string): string {
  const c = hex.replace("#", "");
  const r = parseInt(c.slice(0, 2), 16);
  const g = parseInt(c.slice(2, 4), 16);
  const b = parseInt(c.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.55 ? "#0f172a" : "#ffffff";
}

function PaletteGenerator({ value, onChange, answers = {} }: { value: string[]; onChange: (v: Value) => void; answers?: Answers }) {
  // Local display palette. We only persist to parent state once the user actually
  // interacts (generate / lock+generate / manual pick), so an untouched generator
  // never overrides a prechosen palette direction in the brief.
  const seed = () => {
    const themed = generatePalettes(answers)[0]?.colors;
    return themed && themed.length === PALETTE_SIZE ? themed : randomPalette();
  };
  const [colors, setColors] = useState<string[]>(() =>
    value.length === PALETTE_SIZE ? value : seed()
  );
  const [locked, setLocked] = useState<boolean[]>(() => Array(PALETTE_SIZE).fill(false));
  const [hovering, setHovering] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Keep local palette in sync if the parent value changes (e.g. restored from
  // storage after mount). Guarded so it only mirrors a complete external value.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mirror external (parent/storage) value
    if (value.length === PALETTE_SIZE) setColors(value);
  }, [value]);

  const commit = (next: string[]) => {
    setColors(next);
    onChange(next);
  };

  const regenerate = () => {
    // Generate a fresh on-brand palette derived from the answers, keeping locks.
    const fresh = randomThemedPalette(answers);
    commit(colors.map((c, i) => (locked[i] ? c : fresh[i] ?? randomNiceColor())));
  };

  const toggleLock = (i: number) =>
    setLocked((prev) => prev.map((l, x) => (x === i ? !l : l)));

  const setColor = (i: number, hex: string) =>
    commit(colors.map((c, x) => (x === i ? hex : c)));

  // Spacebar regenerates while the palette is hovered or keyboard-focused.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "Space") return;
      const el = containerRef.current;
      const active = document.activeElement;
      const focusedInside = el && active && el.contains(active);
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if ((hovering || focusedInside) && !isTyping) {
        e.preventDefault();
        regenerate();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hovering, colors, locked]);

  return (
    <div>
      {/* Hint + manual generate */}
      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm text-slate-500">
          Each color maps to a website element (shown on the swatch). Hover and press <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-700">space</kbd> to generate. Lock the ones you like.
        </p>
        <button type="button" onClick={regenerate} className="btn-ghost text-sm">
          ↻ Generate
        </button>
      </div>

      <div
        ref={containerRef}
        tabIndex={0}
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
        className="flex h-56 overflow-hidden rounded-xl border border-slate-200 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        {colors.map((c, i) => {
          const fg = readableOn(c);
          return (
            <div
              key={i}
              className="group relative flex flex-1 flex-col items-center justify-end pb-4 transition-all"
              style={{ background: c }}
            >
              {/* Role label — which website element this color controls */}
              <span
                className="absolute left-1/2 top-3 -translate-x-1/2 whitespace-nowrap text-center text-[10px] font-bold uppercase tracking-wider"
                style={{ color: fg, opacity: 0.85 }}
              >
                {PALETTE_ROLES[i] ?? `Color ${i + 1}`}
              </span>

              {/* Lock toggle */}
              <button
                type="button"
                onClick={() => toggleLock(i)}
                className="absolute right-1/2 top-9 translate-x-1/2 rounded-full p-2 opacity-70 transition hover:opacity-100"
                style={{ color: fg }}
                aria-label={locked[i] ? "Unlock color" : "Lock color"}
                title={locked[i] ? "Unlock" : "Lock"}
              >
                {locked[i] ? (
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M12 1a5 5 0 00-5 5v3H6a2 2 0 00-2 2v9a2 2 0 002 2h12a2 2 0 002-2v-9a2 2 0 00-2-2h-1V6a5 5 0 00-5-5zm3 8H9V6a3 3 0 016 0v3z"/></svg>
                ) : (
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M7 9V6a5 5 0 019.9-1" strokeLinecap="round"/><rect x="4" y="9" width="16" height="12" rx="2"/></svg>
                )}
              </button>

              {/* Hex + manual picker */}
              <div className="flex flex-col items-center gap-1">
                <label className="cursor-pointer" title="Click to set this color manually">
                  <span
                    className="font-mono text-sm font-bold uppercase tracking-wide"
                    style={{ color: fg }}
                  >
                    {c.replace("#", "")}
                  </span>
                  <input
                    type="color"
                    value={c}
                    onChange={(e) => setColor(i, e.target.value)}
                    className="sr-only"
                  />
                </label>
                {locked[i] && (
                  <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: fg, opacity: 0.8 }}>
                    Locked
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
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

// ── Layout density mockups ────────────────────────────────────────────────────

function LayoutMockup({ variant }: { variant: string }) {
  const isAiry  = variant === "layout_airy";
  const isDense = variant === "layout_dense";
  const base: React.CSSProperties = { background: "#fff", borderRadius: 6, overflow: "hidden", width: "100%", aspectRatio: "4/3", fontSize: 0 };
  return (
    <div style={base}>
      {/* Nav */}
      <div style={{ background: "#f8fafc", height: "11%", display: "flex", alignItems: "center", padding: "0 10px", gap: 5 }}>
        <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#4f46e5" }} />
        <div style={{ flex: 1, height: 3, borderRadius: 2, background: "#e2e8f0" }} />
        <div style={{ width: "18%", height: 3, borderRadius: 2, background: "#4f46e5", opacity: 0.7 }} />
      </div>
      {/* Hero */}
      <div style={{ padding: isAiry ? "14px 14px 10px" : isDense ? "5px 10px 4px" : "10px 10px 6px" }}>
        <div style={{ height: isAiry ? 14 : isDense ? 7 : 10, width: "62%", borderRadius: 2, background: "#0f172a", marginBottom: isAiry ? 8 : 4 }} />
        {!isDense && <div style={{ height: 4, width: "82%", borderRadius: 2, background: "#94a3b8", marginBottom: 3 }} />}
        <div style={{ height: 4, width: "68%", borderRadius: 2, background: "#94a3b8", marginBottom: isAiry ? 10 : 5 }} />
        <div style={{ height: isAiry ? 14 : isDense ? 8 : 11, width: "26%", borderRadius: 4, background: "#4f46e5" }} />
      </div>
      {/* Content */}
      {isDense ? (
        <>
          {[0, 1].map((row) => (
            <div key={row} style={{ display: "flex", gap: 3, padding: "3px 10px" }}>
              {[78, 62, 85, 70].map((w, i) => (
                <div key={i} style={{ flex: 1, background: "#f1f5f9", borderRadius: 3, padding: "3px 4px" }}>
                  <div style={{ height: 3, width: `${w}%`, borderRadius: 1, background: "#cbd5e1", marginBottom: 2 }} />
                  <div style={{ height: 2, width: "90%", borderRadius: 1, background: "#e2e8f0" }} />
                </div>
              ))}
            </div>
          ))}
        </>
      ) : (
        <div style={{ display: "flex", gap: isAiry ? 6 : 4, padding: isAiry ? "6px 14px" : "6px 10px" }}>
          {[85, 65, 75].map((w, i) => (
            <div key={i} style={{ flex: 1, background: "#f1f5f9", borderRadius: 4, padding: isAiry ? 7 : 5 }}>
              <div style={{ height: 4, width: `${w}%`, borderRadius: 2, background: "#cbd5e1", marginBottom: 3 }} />
              <div style={{ height: 3, width: "100%", borderRadius: 2, background: "#e2e8f0" }} />
              {!isAiry && <div style={{ height: 3, width: "78%", borderRadius: 2, background: "#e2e8f0", marginTop: 2 }} />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Type / readability mockups ───────────────────────────────────────────────

function TypeMockup({ variant }: { variant: string }) {
  const base: React.CSSProperties = { background: "#fff", borderRadius: 6, overflow: "hidden", width: "100%", aspectRatio: "4/3", fontSize: 0, padding: "14px 16px" };
  if (variant === "type_display") return (
    <div style={base}>
      <div style={{ height: 20, width: "72%", borderRadius: 3, background: "#0f172a", marginBottom: 10 }} />
      <div style={{ height: 8, width: "88%", borderRadius: 2, background: "#64748b", marginBottom: 5 }} />
      <div style={{ height: 8, width: "68%", borderRadius: 2, background: "#64748b", marginBottom: 14 }} />
      <div style={{ height: 13, width: "30%", borderRadius: 4, background: "#4f46e5" }} />
    </div>
  );
  if (variant === "type_compact") return (
    <div style={base}>
      {[80, 100, 92, 74, 96, 85, 78, 100, 82].map((w, i) => (
        <div key={i} style={{ height: i % 4 === 0 ? 5 : 3, width: `${w}%`, borderRadius: 1, background: i % 4 === 0 ? "#334155" : "#94a3b8", marginBottom: i % 4 === 3 ? 7 : 4, opacity: 0.65 + (i % 3) * 0.12 }} />
      ))}
    </div>
  );
  // balanced
  return (
    <div style={base}>
      <div style={{ height: 13, width: "64%", borderRadius: 2, background: "#0f172a", marginBottom: 8 }} />
      <div style={{ height: 5, width: "88%", borderRadius: 2, background: "#94a3b8", marginBottom: 4 }} />
      <div style={{ height: 5, width: "76%", borderRadius: 2, background: "#94a3b8", marginBottom: 11 }} />
      <div style={{ height: 8, width: "50%", borderRadius: 2, background: "#334155", marginBottom: 6 }} />
      <div style={{ height: 4, width: "84%", borderRadius: 2, background: "#94a3b8", marginBottom: 3 }} />
      <div style={{ height: 4, width: "72%", borderRadius: 2, background: "#94a3b8" }} />
    </div>
  );
}

// ── Photo mood mockups ────────────────────────────────────────────────────────

const PHOTO_MOOD: Record<string, { fill1: string; fill2: string; fill3: string; accent: string; bar: string }> = {
  mood_bright:    { fill1: "#fffbeb", fill2: "#fef3c7", fill3: "#fde68a", accent: "#f97316", bar: "#431407" },
  mood_clean:     { fill1: "#f8fafc", fill2: "#e2e8f0", fill3: "#94a3b8", accent: "#4f46e5", bar: "#0f172a" },
  mood_rugged:    { fill1: "#1c1917", fill2: "#292524", fill3: "#44403c", accent: "#dc2626", bar: "#f5f5f4" },
  mood_premium:   { fill1: "#09090b", fill2: "#18181b", fill3: "#27272a", accent: "#d4af37", bar: "#fafaf9" },
  mood_technical: { fill1: "#0f172a", fill2: "#1e293b", fill3: "#0e7490", accent: "#22d3ee", bar: "#e2e8f0" },
};

function PhotoMoodMockup({ variant }: { variant: string }) {
  const c = PHOTO_MOOD[variant] ?? PHOTO_MOOD.mood_clean;
  return (
    <div style={{ background: c.fill1, borderRadius: 6, overflow: "hidden", width: "100%", aspectRatio: "4/3", fontSize: 0, position: "relative" }}>
      {/* Photo fill — gradient bands simulate a color grade */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "68%", background: `linear-gradient(135deg, ${c.fill1} 0%, ${c.fill2} 55%, ${c.fill3} 100%)` }} />
      {/* Highlight block */}
      <div style={{ position: "absolute", top: "10%", left: "10%", width: "32%", height: "28%", borderRadius: 4, background: c.accent, opacity: 0.18 }} />
      {/* Accent dot */}
      <div style={{ position: "absolute", top: "22%", right: "16%", width: 9, height: 9, borderRadius: "50%", background: c.accent, opacity: 0.9 }} />
      {/* Left accent stripe */}
      <div style={{ position: "absolute", left: 0, top: 0, bottom: "28%", width: 3, background: c.accent }} />
      {/* Bottom caption strip */}
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "28%", background: c.fill2, padding: "7px 10px" }}>
        <div style={{ height: 5, width: "52%", borderRadius: 2, background: c.accent, opacity: 0.75, marginBottom: 4 }} />
        <div style={{ height: 3, width: "72%", borderRadius: 2, background: c.bar, opacity: 0.25 }} />
      </div>
    </div>
  );
}

// ── Photo focus / composition mockups ────────────────────────────────────────

function PhotoFocusMockup({ variant }: { variant: string }) {
  const base: React.CSSProperties = { background: "#f8fafc", borderRadius: 6, overflow: "hidden", width: "100%", aspectRatio: "4/3", fontSize: 0, position: "relative" };

  if (variant === "photo_product") return (
    <div style={base}>
      <div style={{ position: "absolute", inset: 0, background: "#f1f5f9" }} />
      {/* Product pedestal */}
      <div style={{ position: "absolute", top: "12%", left: "50%", transform: "translateX(-50%)", width: "52%", height: "56%", borderRadius: 6, background: "#e2e8f0" }} />
      <div style={{ position: "absolute", top: "18%", left: "50%", transform: "translateX(-50%)", width: "36%", height: "40%", borderRadius: 4, background: "#cbd5e1" }} />
      <div style={{ position: "absolute", bottom: "10%", left: "50%", transform: "translateX(-50%)", height: 3, width: "38%", borderRadius: 2, background: "#94a3b8" }} />
      <div style={{ position: "absolute", bottom: "16%", left: "50%", transform: "translateX(-50%)", height: 3, width: "22%", borderRadius: 2, background: "#64748b" }} />
    </div>
  );

  if (variant === "photo_lifestyle") return (
    <div style={{ ...base, background: "#fff7ed" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "72%", background: "linear-gradient(135deg, #fed7aa 0%, #fef3c7 100%)" }} />
      {/* Person silhouette */}
      <div style={{ position: "absolute", bottom: "26%", left: "38%", width: 14, height: 26, borderRadius: "50% 50% 0 0", background: "#c2410c", opacity: 0.6 }} />
      <div style={{ position: "absolute", bottom: "40%", left: "36%", width: 18, height: 18, borderRadius: "50%", background: "#9a3412", opacity: 0.5 }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "24%", background: "#fff7ed", padding: "6px 10px" }}>
        <div style={{ height: 4, width: "48%", borderRadius: 2, background: "#ea580c", opacity: 0.5, marginBottom: 3 }} />
        <div style={{ height: 3, width: "32%", borderRadius: 2, background: "#c2410c", opacity: 0.3 }} />
      </div>
    </div>
  );

  if (variant === "photo_industrial") return (
    <div style={{ ...base, background: "#1c1917" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "76%", background: "linear-gradient(180deg, #292524 0%, #1c1917 100%)" }} />
      {/* Structural elements */}
      {[10, 30, 60, 78].map((left, i) => (
        <div key={i} style={{ position: "absolute", top: "10%", left: `${left}%`, width: 2, height: "58%", background: "#57534e", opacity: 0.5 }} />
      ))}
      <div style={{ position: "absolute", top: "20%", left: "8%", right: "18%", height: 1, background: "#57534e", opacity: 0.3 }} />
      <div style={{ position: "absolute", top: "38%", left: "8%", right: "18%", height: 1, background: "#57534e", opacity: 0.2 }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "22%", background: "#292524", padding: "5px 10px" }}>
        <div style={{ height: 4, width: "42%", borderRadius: 2, background: "#dc2626", opacity: 0.7, marginBottom: 3 }} />
        <div style={{ height: 3, width: "60%", borderRadius: 2, background: "#78716c", opacity: 0.5 }} />
      </div>
    </div>
  );

  if (variant === "photo_team") return (
    <div style={{ ...base, background: "#f8fafc", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, padding: "12px 10px" }}>
      <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
        {[["#cbd5e1", 32], ["#94a3b8", 28], ["#cbd5e1", 32]].map(([bg, h], i) => (
          <div key={i} style={{ width: 28, height: h as number, borderRadius: 5, background: bg as string }} />
        ))}
      </div>
      <div style={{ height: 4, width: "45%", borderRadius: 2, background: "#64748b", opacity: 0.5 }} />
      <div style={{ height: 3, width: "30%", borderRadius: 2, background: "#94a3b8", opacity: 0.4 }} />
    </div>
  );

  if (variant === "photo_customer") return (
    <div style={{ ...base, background: "#fafaf9", display: "flex" }}>
      {/* Portrait */}
      <div style={{ width: "38%", background: "#e7e5e4", flexShrink: 0 }} />
      {/* Quote content */}
      <div style={{ flex: 1, padding: "10px 9px", display: "flex", flexDirection: "column", justifyContent: "center", gap: 5 }}>
        <div style={{ width: 10, height: 10, borderRadius: 2, background: "#d4af37", opacity: 0.85 }} />
        {[88, 76, 66].map((w, i) => (
          <div key={i} style={{ height: 4, width: `${w}%`, borderRadius: 2, background: "#78716c", opacity: 0.45 }} />
        ))}
        <div style={{ height: 3, width: "46%", borderRadius: 2, background: "#44403c", opacity: 0.35, marginTop: 2 }} />
      </div>
    </div>
  );

  return <StyleMockup style="minimal" />;
}

// Dispatches to the correct mockup renderer based on value prefix
function OptionMockup({ value }: { value: string }) {
  if (value.startsWith("layout_")) return <LayoutMockup variant={value} />;
  if (value.startsWith("type_"))   return <TypeMockup variant={value} />;
  if (value.startsWith("mood_"))   return <PhotoMoodMockup variant={value} />;
  if (value.startsWith("photo_"))  return <PhotoFocusMockup variant={value} />;
  return <StyleMockup style={value} />;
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
    <div>
      {multi && (
        <p className="mb-2 text-xs text-slate-400">Click in priority order. Your first pick ranks highest.</p>
      )}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {options.map((o) => {
        const rank = value.indexOf(o.value);
        const active = rank !== -1;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => toggle(o.value)}
            className={`group relative flex flex-col overflow-hidden rounded-xl border-2 text-left transition-all ${
              active ? "border-indigo-600 shadow-md shadow-spray-100 ring-2 ring-spray-400" : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <OptionMockup value={o.value} />
            <div className={`px-3 py-2 ${active ? "bg-indigo-50" : "bg-white"}`}>
              <span className={`text-sm font-semibold ${active ? "text-indigo-700" : "text-slate-800"}`}>
                {o.label}
              </span>
              {o.description && <span className="block text-xs text-slate-500">{o.description}</span>}
            </div>
            {active && (
              <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                {multi ? rank + 1 : "✓"}
              </span>
            )}
          </button>
        );
      })}
      </div>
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
    <div>
      <p className="mb-2 text-xs text-slate-400">Click in priority order. Your first pick ranks highest.</p>
      <div className="grid gap-3 sm:grid-cols-2">
      {options.map((o) => {
        const rank = value.indexOf(o.value);
        const active = rank !== -1;
        const colors = o.colors ?? [];
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => toggle(o.value)}
            className={`flex items-center gap-3 rounded-xl border-2 p-3 text-left transition-all ${
              active ? "border-indigo-600 bg-indigo-50 ring-2 ring-spray-400" : "border-slate-200 bg-white hover:border-slate-300"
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
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">{rank + 1}</span>
            )}
          </button>
        );
      })}
      </div>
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
        families.map((f) => f.replace(/ /g, "+") + ":wght@400;600;700").join("&family=") +
        "&display=swap";
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = url;
      document.head.appendChild(link);
      families.forEach((f) => FONT_LOAD_CACHE.add(f));
    }
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {options.map((o) => {
        const active = value === o.value;
        const font = o.fontFamily ?? "system-ui";
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={`flex flex-col rounded-xl border-2 p-5 text-left transition-all ${
              active ? "border-indigo-600 bg-indigo-50 shadow-md shadow-spray-100 ring-2 ring-spray-400" : "border-slate-200 bg-white hover:border-slate-300"
            }`}
          >
            {/* Top row: product eyebrow (in font) + style/font label in the corner */}
            <div className="mb-2 flex items-start justify-between gap-3">
              <span
                style={{ fontFamily: font }}
                className="text-[11px] font-semibold uppercase tracking-widest text-indigo-500"
              >
                New Arrival
              </span>
              <div className="shrink-0 text-right">
                <span className={`block text-[11px] font-bold uppercase tracking-wider ${active ? "text-indigo-600" : "text-slate-700"}`}>
                  {o.label}
                </span>
                {o.fontFamily && (
                  <span className="block font-mono text-[11px] text-slate-400">{o.fontFamily}</span>
                )}
              </div>
            </div>

            {/* Mock product content, all rendered in the candidate font */}
            <div style={{ fontFamily: font }} className="flex flex-col">
              <span className="text-2xl font-bold leading-tight text-slate-900">
                Modular Shelving System
              </span>
              <span className="mt-1 text-sm leading-snug text-slate-600">
                Powder-coated steel frame with five adjustable oak shelves, built for any room.
              </span>
              <span className="mt-3 flex items-center gap-3">
                <span className="text-lg font-bold text-slate-900">$249</span>
                <span className="text-xs text-slate-400 line-through">$329</span>
                <span className="ml-auto rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white">
                  Add to Cart
                </span>
              </span>
            </div>

            {o.description && (
              <span className="mt-3 border-t border-slate-100 pt-2 text-xs text-slate-500">{o.description}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// ── Personality Pair ──────────────────────────────────────────────────────────

type PersonalityKey =
  | "traditional" | "modern"
  | "corporate"   | "friendly"
  | "premium"     | "affordable"
  | "technical"   | "simple"
  | "conservative"| "innovative"
  | "serious"     | "approachable"
  | "expert"      | "teacher";

interface PersonalityConfig {
  bg: string; accent: string; text: string; muted: string;
  keywords: [string, string, string];
  visual: "lines" | "geo" | "dots" | "circles" | "organic" | "shards" | "pulse";
  font: string;
  gFont?: string;
  titleStyle: React.CSSProperties;
}

const PERSONALITY: Record<PersonalityKey, PersonalityConfig> = {
  // Italic editorial serif — looks like it belongs on a leather-bound cover
  traditional:  { bg: "#fdf8f0", accent: "#1e3a5f", text: "#1e3a5f", muted: "#8b7355", keywords: ["Heritage", "Timeless", "Structured"],  visual: "lines",   font: "'Playfair Display', Georgia, serif",         gFont: "Playfair Display",   titleStyle: { fontSize: "1.45rem", fontWeight: 700, fontStyle: "italic",  letterSpacing: "0.01em"                         } },
  // Heavy, compressed — zero kerning, brutally clean
  modern:       { bg: "#f1f5f9", accent: "#0f172a", text: "#0f172a", muted: "#94a3b8", keywords: ["Minimal", "Clean", "Sharp"],            visual: "geo",     font: "'DM Sans', system-ui, sans-serif",           gFont: "DM Sans",            titleStyle: { fontSize: "1.5rem",  fontWeight: 800,                       letterSpacing: "-0.045em"                        } },
  // Spaced uppercase — formal, badge-like authority
  corporate:    { bg: "#0f172a", accent: "#3b82f6", text: "#f1f5f9", muted: "#475569", keywords: ["Formal", "Polished", "Grid"],           visual: "lines",   font: "'IBM Plex Sans', system-ui, sans-serif",     gFont: "IBM Plex Sans",      titleStyle: { fontSize: "0.95rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.12em"                   } },
  // Big, bouncy, no tracking — the font itself does all the warmth work
  friendly:     { bg: "#fff0e6", accent: "#ea580c", text: "#431407", muted: "#fdba74", keywords: ["Warm", "Welcoming", "Human"],           visual: "circles", font: "'Nunito', system-ui, sans-serif",            gFont: "Nunito",             titleStyle: { fontSize: "1.6rem",  fontWeight: 800,                       letterSpacing: "-0.01em"                         } },
  // Whisper-thin, wide spacing — commands silence like a luxury boutique
  premium:      { bg: "#09090b", accent: "#d4af37", text: "#fafaf9", muted: "#525252", keywords: ["Refined", "Exclusive", "Elevated"],     visual: "geo",     font: "'Cormorant Garamond', Georgia, serif",       gFont: "Cormorant Garamond", titleStyle: { fontSize: "1.65rem", fontWeight: 300, textTransform: "uppercase", letterSpacing: "0.18em", lineHeight: 1  } },
  // Friendly bold — no pretense, clear and direct
  affordable:   { bg: "#f1fef4", accent: "#16a34a", text: "#14532d", muted: "#86efac", keywords: ["Accessible", "Honest", "Value"],        visual: "circles", font: "'Poppins', system-ui, sans-serif",           gFont: "Poppins",            titleStyle: { fontSize: "1.35rem", fontWeight: 700,                       letterSpacing: "-0.01em"                         } },
  // Lowercase monospace — type it out, don't shout it
  technical:    { bg: "#0d1117", accent: "#22d3ee", text: "#e2e8f0", muted: "#21262d", keywords: ["Precise", "Data-driven", "Logical"],    visual: "dots",    font: "'JetBrains Mono', 'Courier New', monospace", gFont: "JetBrains Mono",     titleStyle: { fontSize: "1.1rem",  fontWeight: 400, textTransform: "lowercase", letterSpacing: "0.02em", lineHeight: 1.4 } },
  // Light weight, roomy — confident in having nothing extra
  simple:       { bg: "#ffffff", accent: "#6366f1", text: "#1e1b4b", muted: "#c7d2fe", keywords: ["Clear", "Intuitive", "Direct"],         visual: "geo",     font: "system-ui, sans-serif",                                           titleStyle: { fontSize: "1.5rem",  fontWeight: 300,                       letterSpacing: "-0.01em"                         } },
  // Sturdy upright serif — you've seen this font since kindergarten and trusted it
  conservative: { bg: "#f5f5f0", accent: "#374151", text: "#1f2937", muted: "#9ca3af", keywords: ["Trusted", "Stable", "Proven"],         visual: "lines",   font: "'Merriweather', Georgia, serif",             gFont: "Merriweather",       titleStyle: { fontSize: "1.15rem", fontWeight: 700,                       letterSpacing: "0.01em"                          } },
  // All-caps, ultra-bold — feels like a manifesto
  innovative:   { bg: "#4338ca", accent: "#f0abfc", text: "#ffffff", muted: "#818cf8", keywords: ["Bold", "Disruptive", "Forward"],        visual: "shards",  font: "'Space Grotesk', system-ui, sans-serif",     gFont: "Space Grotesk",      titleStyle: { fontSize: "1.4rem",  fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em"                   } },
  // Condensed uppercase Oswald — maximum punch, minimum space
  serious:      { bg: "#1c1917", accent: "#dc2626", text: "#f5f5f4", muted: "#57534e", keywords: ["Direct", "Authoritative", "Focused"],   visual: "geo",     font: "'Oswald', system-ui, sans-serif",            gFont: "Oswald",             titleStyle: { fontSize: "1.7rem",  fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em", lineHeight: 1  } },
  // Soft medium weight — nothing threatening, visually open
  approachable: { bg: "#fff1f2", accent: "#f43f5e", text: "#881337", muted: "#fda4af", keywords: ["Open", "Relaxed", "Inviting"],         visual: "organic", font: "'Quicksand', system-ui, sans-serif",         gFont: "Quicksand",          titleStyle: { fontSize: "1.45rem", fontWeight: 600,                       letterSpacing: "0.02em"                          } },
  // Bold italic Lora — like a chapter heading in an academic textbook
  expert:       { bg: "#2d0a1e", accent: "#d4af37", text: "#fde8d0", muted: "#6b2d4e", keywords: ["Authoritative", "Deep", "Elite"],       visual: "lines",   font: "'Lora', Georgia, serif",                     gFont: "Lora",               titleStyle: { fontSize: "1.35rem", fontWeight: 700, fontStyle: "italic",  letterSpacing: "0.01em"                         } },
  // Clear, generous weight — designed for comprehension first
  teacher:      { bg: "#0d2b2b", accent: "#2dd4bf", text: "#ccfbf1", muted: "#134e4a", keywords: ["Guiding", "Clear", "Empowering"],      visual: "pulse",   font: "'Lexend', system-ui, sans-serif",            gFont: "Lexend",             titleStyle: { fontSize: "1.35rem", fontWeight: 600,                       letterSpacing: "0.02em"                          } },
};

function PersonalityAbstract({ cfg }: { cfg: PersonalityConfig }) {
  const { bg, accent, muted, visual } = cfg;
  const base: React.CSSProperties = { position: "relative", width: "100%", height: 110, overflow: "hidden", background: bg };

  if (visual === "lines") return (
    <div style={base}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 3, background: accent }} />
      <div style={{ padding: "14px 14px 14px 18px", display: "flex", flexDirection: "column", gap: 7 }}>
        {[92, 70, 85, 60].map((w, i) => (
          <div key={i} style={{ height: 3, width: `${w}%`, borderRadius: 2, background: i === 0 ? accent : muted, opacity: i === 0 ? 1 : 0.55 }} />
        ))}
      </div>
    </div>
  );

  if (visual === "geo") return (
    <div style={base}>
      <div style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", width: 44, height: 44, borderRadius: 4, background: accent, opacity: 0.15 }} />
      <div style={{ position: "absolute", right: 20, top: "50%", transform: "translateY(-50%)", width: 28, height: 28, borderRadius: 2, background: accent, opacity: 0.9 }} />
      <div style={{ padding: "14px 16px", display: "flex", flexDirection: "column", gap: 7 }}>
        {[70, 55].map((w, i) => (
          <div key={i} style={{ height: 3, width: `${w}%`, borderRadius: 2, background: muted, opacity: 0.6 }} />
        ))}
      </div>
    </div>
  );

  if (visual === "dots") return (
    <div style={{ ...base, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 6, padding: 12 }}>
        {Array.from({ length: 24 }).map((_, i) => (
          <div key={i} style={{ width: 5, height: 5, borderRadius: "50%", background: i % 5 === 0 ? accent : muted, opacity: i % 5 === 0 ? 1 : 0.3 }} />
        ))}
      </div>
    </div>
  );

  if (visual === "circles") return (
    <div style={base}>
      <div style={{ position: "absolute", right: -10, top: -10, width: 64, height: 64, borderRadius: "50%", background: accent, opacity: 0.18 }} />
      <div style={{ position: "absolute", right: 22, bottom: -8, width: 40, height: 40, borderRadius: "50%", background: accent, opacity: 0.28 }} />
      <div style={{ position: "absolute", left: "40%", top: "30%", width: 20, height: 20, borderRadius: "50%", background: accent, opacity: 0.5 }} />
    </div>
  );

  // shards — diagonal slashes (innovative)
  if (visual === "shards") return (
    <div style={base}>
      {[
        { left: "6%",  w: 18, op: 0.55 },
        { left: "26%", w: 10, op: 0.35 },
        { left: "42%", w: 22, op: 0.65 },
        { left: "66%", w: 12, op: 0.40 },
        { left: "82%", w: 28, op: 0.50 },
      ].map((s, i) => (
        <div key={i} style={{ position: "absolute", left: s.left, top: "-10%", width: s.w, height: "130%", background: accent, opacity: s.op, transform: "rotate(20deg)", borderRadius: 2 }} />
      ))}
    </div>
  );

  // pulse — staggered progress steps (teacher)
  if (visual === "pulse") return (
    <div style={{ ...base, display: "flex", flexDirection: "column", justifyContent: "center", gap: 10, padding: "12px 16px" }}>
      {[{ w: "30%" }, { w: "58%" }, { w: "85%" }].map((s, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ width: 14, height: 14, borderRadius: "50%", background: accent, flexShrink: 0, opacity: 0.45 + i * 0.25 }} />
          <div style={{ height: 4, width: s.w, borderRadius: 10, background: accent, opacity: 0.35 + i * 0.28 }} />
        </div>
      ))}
    </div>
  );

  // organic — smooth blobs (approachable)
  return (
    <div style={base}>
      <div style={{ position: "absolute", right: -14, top: -14, width: 72, height: 72, borderRadius: "60% 40% 70% 30% / 50% 60% 40% 50%", background: accent, opacity: 0.22 }} />
      <div style={{ position: "absolute", left: "30%", bottom: -10, width: 56, height: 56, borderRadius: "40% 60% 30% 70% / 60% 40% 60% 40%", background: accent, opacity: 0.32 }} />
      <div style={{ position: "absolute", left: "8%", top: "20%", width: 28, height: 28, borderRadius: "50%", background: accent, opacity: 0.15 }} />
    </div>
  );
}

function PersonalityCard({
  traitKey, label, chosen, onClick,
}: {
  traitKey: string; label: string; chosen: boolean; onClick: () => void;
}) {
  const cfg = PERSONALITY[traitKey as PersonalityKey] ?? PERSONALITY.modern;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative flex flex-col overflow-hidden rounded-xl border-2 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
        chosen
          ? "border-indigo-600 shadow-lg shadow-spray-100 ring-2 ring-spray-400"
          : "border-slate-200 hover:border-slate-300 hover:shadow-md"
      }`}
    >
      {/* Abstract visual */}
      <div className="relative">
        <PersonalityAbstract cfg={cfg} />
        {/* Title bleeds up into the bottom of the visual */}
        <div
          className="absolute bottom-0 left-0 right-0 px-3 pb-2 pt-6"
          style={{
            background: `linear-gradient(to bottom, transparent, ${cfg.bg} 70%)`,
          }}
        >
          <span
            className="block leading-tight"
            style={{ color: cfg.text, fontFamily: cfg.font, ...cfg.titleStyle }}
          >
            {label}
          </span>
        </div>
      </div>

      {/* Keyword chips */}
      <div
        className="flex flex-wrap gap-1.5 px-3 pb-4 pt-2"
        style={{ background: cfg.bg }}
      >
        {cfg.keywords.map((kw) => (
          <span
            key={kw}
            className="rounded-full px-2.5 py-1 text-xs font-semibold uppercase tracking-wide"
            style={{ background: cfg.accent + "28", color: cfg.accent, fontFamily: cfg.font }}
          >
            {kw}
          </span>
        ))}
      </div>

      {chosen && (
        <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white shadow">
          ✓
        </span>
      )}
    </button>
  );
}

// Load all personality Google Fonts once, lazily
const PERSONALITY_FONTS_LOADED = { done: false };
function loadPersonalityFonts() {
  if (typeof window === "undefined" || PERSONALITY_FONTS_LOADED.done) return;
  const families = Object.values(PERSONALITY)
    .map((c) => c.gFont)
    .filter((f): f is string => !!f && !FONT_LOAD_CACHE.has(f));
  if (families.length) {
    const url =
      "https://fonts.googleapis.com/css2?family=" +
      families.map((f) => f.replace(/ /g, "+") + ":wght@400;600;700").join("&family=") +
      "&display=swap";
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = url;
    document.head.appendChild(link);
    families.forEach((f) => FONT_LOAD_CACHE.add(f));
  }
  PERSONALITY_FONTS_LOADED.done = true;
}

function PersonalityPairField({
  left, right, value, onChange,
}: {
  left: string; right: string; value?: string; onChange: (v: Value) => void;
}) {
  loadPersonalityFonts();
  const leftKey  = left.toLowerCase() as PersonalityKey;
  const rightKey = right.toLowerCase() as PersonalityKey;
  return (
    <div className="grid grid-cols-2 gap-4">
      <PersonalityCard
        traitKey={leftKey}
        label={left}
        chosen={value === left}
        onClick={() => onChange(value === left ? "" : left)}
      />
      <PersonalityCard
        traitKey={rightKey}
        label={right}
        chosen={value === right}
        onClick={() => onChange(value === right ? "" : right)}
      />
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
