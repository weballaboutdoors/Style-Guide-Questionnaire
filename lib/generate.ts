import { Answers } from "@/lib/types";

/**
 * Answer-driven generation of color palettes and font shortlists.
 *
 * Nothing here is hardcoded per questionnaire: the palettes and the font
 * recommendations are derived from the brand personality, visual style, and
 * photography mood the respondent already chose. The palette functions are
 * deterministic (same answers -> same palettes) so a selected palette can be
 * resolved back to its colors anywhere downstream (theme, brief, responses).
 */

// ── small utilities ───────────────────────────────────────────────────────────

function asArray(v?: Answers[string]): string[] {
  if (Array.isArray(v)) return v.map(String);
  if (typeof v === "string" && v) return [v];
  return [];
}
function first(v?: Answers[string]): string {
  return asArray(v)[0] ?? "";
}
function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

/** HSL (h in deg, s/l in 0..1) -> #rrggbb */
export function hslToHex(h: number, s: number, l: number): string {
  h = ((h % 360) + 360) % 360;
  s = clamp(s, 0, 1);
  l = clamp(l, 0, 1);
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const c = l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return Math.round(255 * c).toString(16).padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

// ── brand profile derived from the answers ─────────────────────────────────────

interface Personality {
  modern: boolean; traditional: boolean;
  friendly: boolean; corporate: boolean;
  premium: boolean; affordable: boolean;
  technical: boolean; simple: boolean;
  innovative: boolean; conservative: boolean;
  approachable: boolean; serious: boolean;
  teacher: boolean; expert: boolean;
}

function personality(answers: Answers): Personality {
  const g = (id: string) => String(answers[id] ?? "");
  return {
    modern: g("bp_traditional_modern") === "Modern",
    traditional: g("bp_traditional_modern") === "Traditional",
    friendly: g("bp_corporate_friendly") === "Friendly",
    corporate: g("bp_corporate_friendly") === "Corporate",
    premium: g("bp_premium_affordable") === "Premium",
    affordable: g("bp_premium_affordable") === "Affordable",
    technical: g("bp_technical_simple") === "Technical",
    simple: g("bp_technical_simple") === "Simple",
    innovative: g("bp_conservative_innovative") === "Innovative",
    conservative: g("bp_conservative_innovative") === "Conservative",
    approachable: g("bp_serious_approachable") === "Approachable",
    serious: g("bp_serious_approachable") === "Serious",
    teacher: g("bp_expert_teacher") === "Teacher",
    expert: g("bp_expert_teacher") === "Expert",
  };
}

function lerpHue(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Primary brand hue (degrees) derived from photography mood + personality + style. */
function baseHue(answers: Answers, p: Personality): number {
  const mood = first(answers.image_mood);
  const moodHue: Record<string, number> = {
    mood_bright: 35,
    mood_clean: 208,
    mood_rugged: 24,
    mood_premium: 255,
    mood_technical: 188,
  };
  let h = moodHue[mood] ?? 218;
  const styles = asArray(answers.design_styles);
  if (styles.includes("warm") || p.friendly || p.approachable) h = lerpHue(h, 30, 0.4);
  if (styles.includes("techy") || p.technical) h = lerpHue(h, 195, 0.4);
  if (p.premium || styles.includes("bold")) h = lerpHue(h, 255, 0.3);
  if (p.traditional || p.conservative) h = lerpHue(h, 215, 0.3);
  return h;
}

function baseSat(answers: Answers, p: Personality): number {
  const mood = first(answers.image_mood);
  let s = 0.55;
  if (mood === "mood_premium" || mood === "mood_clean") s = 0.45;
  if (mood === "mood_bright") s = 0.72;
  if (mood === "mood_technical") s = 0.5;
  const styles = asArray(answers.design_styles);
  if (styles.includes("bold")) s += 0.1;
  if (styles.includes("minimal")) s -= 0.08;
  if (p.affordable || p.friendly) s += 0.06;
  if (p.premium) s -= 0.04;
  return clamp(s, 0.32, 0.85);
}

function navLightness(answers: Answers, p: Personality): number {
  const styles = asArray(answers.design_styles);
  let l = 0.22;
  if (styles.includes("bold") || styles.includes("industrial") || p.premium) l = 0.15;
  if (styles.includes("minimal") || p.affordable) l = 0.27;
  return l;
}

// ── palettes ────────────────────────────────────────────────────────────────

export interface GenPalette {
  value: string;        // stable id, e.g. "gen-0"
  label: string;        // descriptive, references the brand tone
  colors: string[];     // role-ordered: [background, nav, button, text, accent]
}

interface Strategy {
  key: string;
  label: string;
  accentShift: number;
  mono?: boolean;
  neutralNav?: boolean;
}

const STRATEGIES: Strategy[] = [
  { key: "signature", label: "Signature", accentShift: 0 },
  { key: "complementary", label: "Complementary", accentShift: 180 },
  { key: "harmonious", label: "Harmonious", accentShift: 35 },
  { key: "balanced", label: "Balanced", accentShift: -35 },
  { key: "tonal", label: "Tonal", accentShift: 0, mono: true },
  { key: "contrast", label: "High Contrast", accentShift: 0, neutralNav: true },
];

function toneWord(p: Personality): string {
  if (p.premium) return "Premium";
  if (p.friendly || p.approachable) return "Friendly";
  if (p.technical || p.expert) return "Technical";
  if (p.traditional || p.conservative) return "Classic";
  if (p.affordable) return "Approachable";
  return "Modern";
}

export function generatePalettes(answers: Answers): GenPalette[] {
  const p = personality(answers);
  const h = baseHue(answers, p);
  const s = baseSat(answers, p);
  const nl = navLightness(answers, p);
  const minimal = asArray(answers.design_styles).includes("minimal");
  const tone = toneWord(p);

  return STRATEGIES.map((st, i) => {
    const accentHue = h + st.accentShift;
    const bg = minimal ? "#ffffff" : hslToHex(h, clamp(s * 0.18, 0.05, 0.2), 0.975);
    const nav = st.neutralNav
      ? hslToHex(h, 0.1, 0.12)
      : hslToHex(h, clamp(s * 0.55, 0.25, 0.6), nl);
    const button = hslToHex(
      accentHue,
      clamp(s + 0.1, 0.42, 0.9),
      st.mono ? clamp(nl + 0.3, 0.42, 0.6) : 0.5,
    );
    const text = hslToHex(h, 0.18, 0.16);
    const accent = st.mono
      ? hslToHex(h, clamp(s, 0.4, 0.85), 0.62)
      : hslToHex(accentHue, clamp(s + 0.05, 0.42, 0.9), 0.55);
    return {
      value: `gen-${i}`,
      label: `${tone} ${st.label}`,
      colors: [bg, nav, button, text, accent],
    };
  });
}

/** Legacy curated palette slugs (kept so older saved submissions still resolve). */
const LEGACY_PALETTES: Record<string, string[]> = {
  navy_gold: ["#1e3a5f", "#2d5a8e", "#b8860b", "#f5f0e8"],
  slate_white: ["#1e293b", "#334155", "#64748b", "#f8fafc"],
  charcoal_violet: ["#0f172a", "#4f46e5", "#818cf8", "#e0e7ff"],
  forest_cream: ["#14532d", "#166534", "#d4a843", "#fdfcf7"],
  industrial_orange: ["#1c1917", "#292524", "#ea580c", "#fed7aa"],
  royal_silver: ["#1d4ed8", "#3b82f6", "#94a3b8", "#f1f5f9"],
};

/** Resolve a selected palette value to its colors (generated first, then legacy). */
export function paletteColors(answers: Answers, value: string): string[] | null {
  const gen = generatePalettes(answers).find((p) => p.value === value);
  if (gen) return gen.colors;
  return LEGACY_PALETTES[value] ?? null;
}

/** A label for a selected palette value, generated or legacy. */
export function paletteLabel(answers: Answers, value: string): string {
  const gen = generatePalettes(answers).find((p) => p.value === value);
  if (gen) return gen.label;
  const legacyLabels: Record<string, string> = {
    navy_gold: "Navy & Gold",
    slate_white: "Slate & White",
    charcoal_violet: "Charcoal & Violet",
    forest_cream: "Forest & Cream",
    industrial_orange: "Industrial & Orange",
    royal_silver: "Royal Blue & Silver",
  };
  return legacyLabels[value] ?? value;
}

/**
 * A fresh, answer-themed 5-color palette for the interactive generator. Uses
 * controlled randomness around the brand's derived hue so every "generate"
 * stays on-brand but offers variety. Returns role-ordered colors.
 */
export function randomThemedPalette(answers: Answers): string[] {
  const p = personality(answers);
  const h = baseHue(answers, p);
  const s = baseSat(answers, p);
  const minimal = asArray(answers.design_styles).includes("minimal");
  const rnd = (range: number) => (Math.random() * 2 - 1) * range;
  // Center each role's saturation on the brand's derived saturation `s` (with a
  // little jitter) so regenerated palettes stay on-brand rather than fully random.
  const jitterS = (base: number, spread: number, lo: number, hi: number) =>
    clamp(base + rnd(spread), lo, hi);

  const bg = minimal && Math.random() < 0.6
    ? "#ffffff"
    : hslToHex(h + rnd(8), jitterS(s * 0.3, 0.06, 0.05, 0.24), 0.95 + Math.random() * 0.03);
  const nav = hslToHex(h + rnd(12), jitterS(s * 0.85, 0.12, 0.25, 0.7), 0.14 + Math.random() * 0.12);
  const accentHue = h + [0, 180, 35, -35, 150][Math.floor(Math.random() * 5)];
  const button = hslToHex(accentHue, jitterS(s + 0.1, 0.12, 0.45, 0.92), 0.46 + Math.random() * 0.12);
  const text = hslToHex(h + rnd(6), jitterS(s * 0.4, 0.08, 0.08, 0.26), 0.14 + Math.random() * 0.06);
  const accent = hslToHex(accentHue + rnd(10), jitterS(s + 0.05, 0.14, 0.42, 0.9), 0.5 + Math.random() * 0.12);
  return [bg, nav, button, text, accent];
}

// ── fonts ─────────────────────────────────────────────────────────────────────

export interface GenFont {
  value: string;        // stable slug, e.g. "ibm-plex-sans"
  label: string;        // font family name
  description: string;  // why it fits, referencing the answers
  fontFamily: string;   // Google Font family
}

interface FontDef {
  family: string;
  tags: string[];
  serif?: boolean;
}

export const FONT_LIBRARY: Record<string, FontDef> = {
  inter: { family: "Inter", tags: ["modern", "corporate", "clean", "simple"] },
  manrope: { family: "Manrope", tags: ["modern", "friendly", "clean"] },
  "dm-sans": { family: "DM Sans", tags: ["modern", "minimal", "friendly"] },
  "space-grotesk": { family: "Space Grotesk", tags: ["modern", "techy", "innovative"] },
  sora: { family: "Sora", tags: ["techy", "modern", "innovative"] },
  "ibm-plex-sans": { family: "IBM Plex Sans", tags: ["technical", "corporate", "expert"] },
  "work-sans": { family: "Work Sans", tags: ["clean", "simple", "corporate"] },
  "barlow-condensed": { family: "Barlow Condensed", tags: ["industrial", "bold", "serious"] },
  oswald: { family: "Oswald", tags: ["industrial", "bold", "serious"] },
  poppins: { family: "Poppins", tags: ["friendly", "approachable", "modern"] },
  nunito: { family: "Nunito", tags: ["friendly", "approachable", "affordable"] },
  "playfair-display": { family: "Playfair Display", tags: ["premium", "editorial", "classic", "traditional"], serif: true },
  cormorant: { family: "Cormorant", tags: ["premium", "editorial", "luxury"], serif: true },
  merriweather: { family: "Merriweather", tags: ["traditional", "trustworthy", "classic"], serif: true },
  lora: { family: "Lora", tags: ["traditional", "warm", "editorial"], serif: true },
};

/** Legacy type_category slugs -> font family (older saved submissions). */
const LEGACY_FONTS: Record<string, string> = {
  modern_corporate: "Inter",
  industrial: "Barlow Condensed",
  luxury: "Playfair Display",
  technical: "IBM Plex Sans",
  traditional: "Merriweather",
  friendly: "Nunito",
};

function traitWeights(answers: Answers): Record<string, number> {
  const p = personality(answers);
  const t: Record<string, number> = {};
  const add = (k: string, n = 1) => { t[k] = (t[k] ?? 0) + n; };

  if (p.modern) add("modern", 2);
  if (p.traditional) { add("traditional", 2); add("classic"); }
  if (p.friendly) { add("friendly", 2); add("approachable"); }
  if (p.corporate) add("corporate", 2);
  if (p.premium) { add("premium", 2); add("editorial"); }
  if (p.affordable) add("affordable", 2);
  if (p.technical) { add("technical", 2); add("expert"); }
  if (p.simple) { add("simple", 2); add("clean"); }
  if (p.innovative) add("innovative", 2);
  if (p.conservative) add("classic");
  if (p.approachable) add("approachable", 2);
  if (p.serious) add("serious", 2);
  if (p.teacher) add("approachable");
  if (p.expert) add("expert", 2);

  const styleTags: Record<string, string[]> = {
    minimal: ["minimal", "clean"],
    bold: ["bold", "serious"],
    classic: ["classic", "editorial"],
    techy: ["techy", "modern"],
    warm: ["warm", "friendly"],
    industrial: ["industrial", "serious"],
  };
  asArray(answers.design_styles).forEach((st) => (styleTags[st] ?? []).forEach((k) => add(k)));

  if (first(answers.type_scale) === "type_display") add("bold");
  const moodTags: Record<string, string[]> = {
    mood_premium: ["premium", "editorial"],
    mood_technical: ["technical"],
    mood_bright: ["friendly"],
    mood_rugged: ["industrial"],
    mood_clean: ["clean"],
  };
  (moodTags[first(answers.image_mood)] ?? []).forEach((k) => add(k));
  return t;
}

function fontDescription(def: FontDef, t: Record<string, number>): string {
  const matched = def.tags.filter((tag) => t[tag]).sort((a, b) => (t[b] ?? 0) - (t[a] ?? 0));
  const words = matched.slice(0, 2);
  if (!words.length) return def.serif ? "Editorial serif option" : "Versatile, neutral sans-serif";
  return `Fits your ${words.join(" and ")} direction`;
}

export function generateFonts(answers: Answers): GenFont[] {
  const t = traitWeights(answers);
  const scored = Object.entries(FONT_LIBRARY).map(([value, def]) => ({
    value,
    def,
    score: def.tags.reduce((sum, tag) => sum + (t[tag] ?? 0), 0),
  }));
  scored.sort((a, b) => b.score - a.score || a.value.localeCompare(b.value));
  return scored.slice(0, 6).map(({ value, def }) => ({
    value,
    fontFamily: def.family,
    label: def.family,
    description: fontDescription(def, t),
  }));
}

/** Resolve a selected font value to its family (generated library first, then legacy). */
export function fontFamilyFor(value: string): string | undefined {
  if (!value) return undefined;
  if (FONT_LIBRARY[value]) return FONT_LIBRARY[value].family;
  return LEGACY_FONTS[value];
}

/** A label for a selected font value. */
export function fontLabelFor(answers: Answers, value: string): string {
  const gen = generateFonts(answers).find((f) => f.value === value);
  if (gen) return gen.label;
  return fontFamilyFor(value) ?? value;
}
