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
    default:
      return null;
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
