"use client";

import { useEffect } from "react";
import { Answers } from "@/lib/types";
import { paletteColors, fontFamilyFor } from "@/lib/generate";

/** design_styles[0] -> corner radius character of the mock. */
export const STYLE_RADIUS: Record<string, number> = {
  minimal: 10,
  classic: 8,
  warm: 14,
  bold: 2,
  industrial: 0,
  techy: 4,
};

/** image_mood -> a gradient used to tint placeholder imagery. */
export const MOOD_GRADIENTS: Record<string, [string, string]> = {
  mood_bright: ["#fde68a", "#fb923c"],
  mood_clean: ["#e2e8f0", "#94a3b8"],
  mood_rugged: ["#57534e", "#1c1917"],
  mood_premium: ["#312e81", "#020617"],
  mood_technical: ["#0e7490", "#0f172a"],
};

export type Density = "airy" | "balanced" | "dense";

export function hexToRgb(hex: string): [number, number, number] {
  const c = hex.replace("#", "");
  const n = c.length === 3 ? c.split("").map((x) => x + x).join("") : c;
  return [parseInt(n.slice(0, 2), 16), parseInt(n.slice(2, 4), 16), parseInt(n.slice(4, 6), 16)];
}
export function lum(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}
export function sat(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max === min) return 0;
  const l = (max + min) / 2;
  const d = max - min;
  return l > 0.5 ? d / (2 - max - min) : d / (max + min);
}
export function readableOn(hex: string): string {
  return lum(hex) > 0.55 ? "#0f172a" : "#ffffff";
}
/** Pick a contrast-safe text color: use the chosen color if it reads on bg, else fall back. */
export function safeText(preferred: string, bg: string): string {
  return Math.abs(lum(preferred) - lum(bg)) >= 0.22 ? preferred : readableOn(bg);
}

const FONT_CACHE = new Set<string>();
export function useGoogleFont(family?: string) {
  useEffect(() => {
    if (!family || FONT_CACHE.has(family)) return;
    const url =
      "https://fonts.googleapis.com/css2?family=" +
      family.replace(/ /g, "+") +
      ":wght@400;600;700;800&display=swap";
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = url;
    document.head.appendChild(link);
    FONT_CACHE.add(family);
  }, [family]);
}

export function asArray(v: Answers[string] | undefined): string[] {
  if (Array.isArray(v)) return v.map(String);
  if (typeof v === "string" && v) return [v];
  return [];
}

export interface Theme {
  pageBg: string;     // role 0 — Background
  navBg: string;      // role 1 — Header / Nav
  navText: string;
  button: string;     // role 2 — Button
  buttonText: string;
  text: string;       // role 3 — Text / headings
  accent: string;     // role 4 — Accent
  heroText: string;   // contrast-safe text on the hero (pageBg)
  imageFrom: string;  // imagery placeholder gradient start (from photo mood)
  imageTo: string;    // imagery placeholder gradient end
  density: Density;   // layout_density -> spacing character
  radius: number;
  font: string;
  fontFamily?: string; // bare family name (for Google Font loading)
  hasColor: boolean;
  hasFont: boolean;
}

function deriveDensity(answers: Answers): Density {
  const key = asArray(answers.layout_density)[0];
  if (key === "layout_airy") return "airy";
  if (key === "layout_dense") return "dense";
  return "balanced";
}

/** Convert an arbitrary color list to role-ordered [bg, nav, button, text, accent]. */
function legacyToRoles(colors: string[]): string[] {
  const sorted = [...colors].sort((a, b) => lum(a) - lum(b));
  const darkest = sorted[0];
  const lightest = sorted[sorted.length - 1];
  const remaining = colors.filter((c) => c !== darkest && c !== lightest);
  const accent =
    colors[2] && colors[2] !== darkest && colors[2] !== lightest
      ? colors[2]
      : [...remaining].sort((a, b) => sat(b) - sat(a))[0] ?? colors[2] ?? darkest;
  const pageBg = lum(lightest) > 0.7 ? lightest : "#ffffff";
  const text = lum(pageBg) > 0.6 ? "#1f2937" : "#e5e7eb";
  return [pageBg, darkest, accent, text, accent];
}

export function deriveTheme(answers: Answers): Theme {
  const fontKey = asArray(answers.type_category)[0];
  const family = fontKey ? fontFamilyFor(fontKey) : undefined;
  const styleKey = asArray(answers.design_styles)[0];
  const radius = styleKey && styleKey in STYLE_RADIUS ? STYLE_RADIUS[styleKey] : 8;
  const density = deriveDensity(answers);

  const moodKey = asArray(answers.image_mood)[0];
  const moodGrad = moodKey && MOOD_GRADIENTS[moodKey] ? MOOD_GRADIENTS[moodKey] : null;

  const fontFields = {
    radius,
    density,
    font: family ? `'${family}', system-ui, sans-serif` : "system-ui, sans-serif",
    fontFamily: family,
    hasFont: !!family,
  };

  // Resolve role-ordered colors [bg, nav, button, text, accent] from the answers.
  // Priority: the custom palette generator, then the selected generated palette
  // direction, then a neutral default.
  let roleColors: string[] | null = null;
  let hasColor = false;

  const custom = asArray(answers.custom_palette).filter((c) => /^#[0-9A-Fa-f]{6}$/.test(c));
  if (custom.length >= 5) {
    roleColors = custom.slice(0, 5);
    hasColor = true;
  } else {
    const dir = asArray(answers.color_palette_direction)[0];
    const dirColors = dir ? paletteColors(answers, dir) : null;
    if (dirColors && dirColors.length >= 5) {
      roleColors = dirColors.slice(0, 5); // already role-ordered (generated palettes)
      hasColor = true;
    } else if (dirColors && dirColors.length) {
      roleColors = legacyToRoles(dirColors); // legacy 4-color curated palette
      hasColor = true;
    }
  }

  if (!roleColors) {
    roleColors = legacyToRoles(["#0f172a", "#334155", "#6366f1", "#e2e8f0"]);
    hasColor = false;
  }

  const [bg, nav, button, text, accent] = roleColors;
  return {
    pageBg: bg,
    navBg: nav,
    navText: readableOn(nav),
    button,
    buttonText: readableOn(button),
    text,
    accent,
    heroText: safeText(text, bg),
    imageFrom: moodGrad?.[0] ?? accent,
    imageTo: moodGrad?.[1] ?? nav,
    hasColor,
    ...fontFields,
  };
}
