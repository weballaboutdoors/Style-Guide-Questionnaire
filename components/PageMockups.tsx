"use client";

import { CSSProperties, useState } from "react";
import { Answers } from "@/lib/types";
import { Theme, deriveTheme, lum, readableOn, useGoogleFont } from "@/lib/theme";

/* ----------------------------- placeholder copy ---------------------------- */

const LOREM_SHORT = "Lorem ipsum dolor sit amet, consectetur adipiscing elit.";
const LOREM_MED =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.";
const LOREM_LONG =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.";

const PRODUCTS = [
  "Lorem Ipsum 4500",
  "Dolor Sit Pro",
  "Consectetur Max",
  "Adipiscing Elite",
  "Tempor Series X",
  "Incididunt 90",
  "Magna Aliqua",
  "Veniam Standard",
  "Exercitation Kit",
];
const CATEGORIES = ["Lorem", "Ipsum", "Dolor", "Consectetur", "Adipiscing", "Tempor"];

function price(i: number) {
  return `$${(i * 37 + 49).toFixed(2)}`;
}

/* ------------------------------ density tokens ----------------------------- */

interface Tokens {
  pad: number;       // section horizontal padding
  gap: number;       // grid gap
  cols: number;      // product grid columns
  sectionY: number;  // vertical rhythm between sections
}
function tokensFor(theme: Theme): Tokens {
  if (theme.density === "airy") return { pad: 40, gap: 24, cols: 3, sectionY: 56 };
  if (theme.density === "dense") return { pad: 20, gap: 12, cols: 4, sectionY: 28 };
  return { pad: 28, gap: 18, cols: 4, sectionY: 40 };
}

/* ------------------------------ small helpers ------------------------------ */

function Img({ theme, style }: { theme: Theme; style?: CSSProperties }) {
  return (
    <div
      style={{
        background: `linear-gradient(135deg, ${theme.imageFrom}, ${theme.imageTo})`,
        borderRadius: theme.radius,
        position: "relative",
        overflow: "hidden",
        ...style,
      }}
    >
      <span
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: 0.35,
        }}
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={readableOn(theme.imageTo)} strokeWidth="1.5">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" fill={readableOn(theme.imageTo)} />
          <path d="M21 15l-5-5L5 21" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </div>
  );
}

function Btn({
  theme,
  children,
  variant = "primary",
}: {
  theme: Theme;
  children: React.ReactNode;
  variant?: "primary" | "outline";
}) {
  const base: CSSProperties = {
    borderRadius: theme.radius,
    padding: "10px 18px",
    fontWeight: 700,
    fontSize: 13,
    letterSpacing: 0.2,
    display: "inline-block",
  };
  if (variant === "outline") {
    return (
      <span style={{ ...base, border: `1.5px solid ${theme.heroText}`, color: theme.heroText, opacity: 0.9 }}>
        {children}
      </span>
    );
  }
  return <span style={{ ...base, background: theme.button, color: theme.buttonText }}>{children}</span>;
}

function Bar({ color, w, h = 8, opacity = 1 }: { color: string; w: string | number; h?: number; opacity?: number }) {
  return <div style={{ background: color, opacity, width: w, height: h, borderRadius: 999 }} />;
}

/* --------------------------------- chrome ---------------------------------- */

function Nav({ theme, brand }: { theme: Theme; brand: string }) {
  const links = ["Products", "Solutions", "Resources", "About"];
  return (
    <div
      style={{ background: theme.navBg, padding: "16px 28px", display: "flex", alignItems: "center", gap: 14 }}
    >
      <div
        style={{
          background: theme.accent,
          color: readableOn(theme.accent),
          borderRadius: theme.radius / 1.5,
          width: 28,
          height: 28,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontWeight: 800,
          fontSize: 14,
        }}
      >
        {brand.charAt(0).toUpperCase()}
      </div>
      <span style={{ color: theme.navText, fontWeight: 800, fontSize: 16 }}>{brand}</span>
      <div style={{ marginLeft: 24, display: "flex", gap: 20, flex: 1 }}>
        {links.map((l) => (
          <span key={l} style={{ color: theme.navText, opacity: 0.85, fontSize: 13, fontWeight: 600 }}>
            {l}
          </span>
        ))}
      </div>
      <Btn theme={theme}>Get a Quote</Btn>
    </div>
  );
}

function Footer({ theme, brand }: { theme: Theme; brand: string }) {
  const cols = ["Company", "Products", "Support", "Legal"];
  return (
    <div style={{ background: theme.navBg, padding: "32px 28px 24px" }}>
      <div style={{ display: "grid", gridTemplateColumns: `1.5fr repeat(${cols.length}, 1fr)`, gap: 20 }}>
        <div>
          <span style={{ color: theme.navText, fontWeight: 800, fontSize: 15 }}>{brand}</span>
          <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 7 }}>
            <Bar color={theme.navText} w="90%" h={6} opacity={0.35} />
            <Bar color={theme.navText} w="70%" h={6} opacity={0.35} />
          </div>
        </div>
        {cols.map((c) => (
          <div key={c} style={{ display: "flex", flexDirection: "column", gap: 9 }}>
            <span style={{ color: theme.navText, fontWeight: 700, fontSize: 12, opacity: 0.95 }}>{c}</span>
            {[0, 1, 2].map((i) => (
              <Bar key={i} color={theme.navText} w={`${70 - i * 12}%`} h={5} opacity={0.3} />
            ))}
          </div>
        ))}
      </div>
      <div style={{ marginTop: 24, borderTop: `1px solid ${theme.navText}22`, paddingTop: 14 }}>
        <span style={{ color: theme.navText, opacity: 0.6, fontSize: 11 }}>
          © {new Date().getFullYear()} {brand}. Lorem ipsum dolor sit amet.
        </span>
      </div>
    </div>
  );
}

/* --------------------------------- pages ----------------------------------- */

function HomeMockup({ theme, brand, words, t }: { theme: Theme; brand: string; words: string[]; t: Tokens }) {
  const surface = lum(theme.pageBg) > 0.6 ? "rgba(0,0,0,0.04)" : "rgba(255,255,255,0.07)";
  return (
    <div style={{ background: theme.pageBg, fontFamily: theme.font }}>
      <Nav theme={theme} brand={brand} />

      {/* Hero */}
      <div style={{ padding: `${t.sectionY}px ${t.pad}px`, display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: t.gap, alignItems: "center" }}>
        <div>
          {words.length > 0 && (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
              {words.map((w) => (
                <span
                  key={w}
                  style={{ color: theme.accent, border: `1px solid ${theme.accent}`, borderRadius: 999, padding: "3px 10px", fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.6 }}
                >
                  {w}
                </span>
              ))}
            </div>
          )}
          <div style={{ color: theme.heroText, fontSize: 40, fontWeight: 800, lineHeight: 1.08 }}>
            Lorem ipsum dolor sit amet consectetur
          </div>
          <p style={{ color: theme.heroText, opacity: 0.75, fontSize: 15, lineHeight: 1.6, marginTop: 14 }}>{LOREM_MED}</p>
          <div style={{ display: "flex", gap: 12, marginTop: 22 }}>
            <Btn theme={theme}>Shop Now</Btn>
            <Btn theme={theme} variant="outline">Learn More</Btn>
          </div>
        </div>
        <Img theme={theme} style={{ height: 240 }} />
      </div>

      {/* Category strip */}
      <div style={{ padding: `0 ${t.pad}px ${t.sectionY}px` }}>
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${t.cols}, 1fr)`, gap: t.gap }}>
          {CATEGORIES.slice(0, t.cols).map((c) => (
            <div key={c} style={{ background: surface, borderRadius: theme.radius, padding: 14, textAlign: "center" }}>
              <Img theme={theme} style={{ height: 70, marginBottom: 10 }} />
              <span style={{ color: theme.text, fontWeight: 700, fontSize: 13 }}>{c}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Feature row */}
      <div style={{ background: surface, padding: `${t.sectionY}px ${t.pad}px` }}>
        <div style={{ color: theme.text, fontWeight: 800, fontSize: 24, marginBottom: 6 }}>Why choose {brand}</div>
        <p style={{ color: theme.text, opacity: 0.7, fontSize: 13, marginBottom: 22 }}>{LOREM_SHORT}</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: t.gap }}>
          {[0, 1, 2].map((i) => (
            <div key={i}>
              <div style={{ background: theme.accent, width: 36, height: 36, borderRadius: theme.radius, opacity: 0.9, marginBottom: 12 }} />
              <div style={{ color: theme.text, fontWeight: 700, fontSize: 15, marginBottom: 6 }}>Lorem Feature {i + 1}</div>
              <p style={{ color: theme.text, opacity: 0.65, fontSize: 12.5, lineHeight: 1.6 }}>{LOREM_MED}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA banner */}
      <div style={{ background: theme.accent, padding: `${t.sectionY}px ${t.pad}px`, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20 }}>
        <div>
          <div style={{ color: readableOn(theme.accent), fontWeight: 800, fontSize: 22 }}>Ready to get started?</div>
          <p style={{ color: readableOn(theme.accent), opacity: 0.85, fontSize: 13, marginTop: 4 }}>{LOREM_SHORT}</p>
        </div>
        <span style={{ background: theme.button, color: theme.buttonText, borderRadius: theme.radius, padding: "12px 22px", fontWeight: 800, fontSize: 14 }}>
          Request a Quote
        </span>
      </div>

      <Footer theme={theme} brand={brand} />
    </div>
  );
}

function CategoryMockup({ theme, brand, t }: { theme: Theme; brand: string; t: Tokens }) {
  const surface = lum(theme.pageBg) > 0.6 ? "rgba(0,0,0,0.04)" : "rgba(255,255,255,0.07)";
  const filters = ["All", "In Stock", "Top Rated", "On Sale", "New"];
  return (
    <div style={{ background: theme.pageBg, fontFamily: theme.font }}>
      <Nav theme={theme} brand={brand} />

      {/* Breadcrumb + title */}
      <div style={{ padding: `${t.pad}px ${t.pad}px 0` }}>
        <span style={{ color: theme.text, opacity: 0.55, fontSize: 12 }}>Home / Products / Lorem Category</span>
        <div style={{ color: theme.heroText, fontWeight: 800, fontSize: 30, marginTop: 8 }}>Lorem Category</div>
        <p style={{ color: theme.text, opacity: 0.7, fontSize: 13, marginTop: 4 }}>{LOREM_SHORT}</p>
        <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
          {filters.map((f, i) => (
            <span
              key={f}
              style={{
                borderRadius: 999,
                padding: "6px 14px",
                fontSize: 12,
                fontWeight: 700,
                background: i === 0 ? theme.button : surface,
                color: i === 0 ? theme.buttonText : theme.text,
              }}
            >
              {f}
            </span>
          ))}
        </div>
      </div>

      {/* Grid with sidebar */}
      <div style={{ padding: `${t.gap}px ${t.pad}px ${t.sectionY}px`, display: "grid", gridTemplateColumns: "180px 1fr", gap: t.gap }}>
        {/* Filter sidebar */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {["Category", "Price", "Brand"].map((group) => (
            <div key={group}>
              <span style={{ color: theme.text, fontWeight: 700, fontSize: 13 }}>{group}</span>
              <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 9 }}>
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ width: 13, height: 13, borderRadius: 3, border: `1.5px solid ${theme.text}55` }} />
                    <Bar color={theme.text} w={`${60 - i * 8}%`} h={6} opacity={0.5} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Product grid */}
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${t.cols}, 1fr)`, gap: t.gap }}>
          {PRODUCTS.map((p, i) => (
            <div key={p} style={{ background: surface, borderRadius: theme.radius, padding: 12, display: "flex", flexDirection: "column" }}>
              <Img theme={theme} style={{ height: 100, marginBottom: 10 }} />
              <span style={{ color: theme.text, fontWeight: 700, fontSize: 13, lineHeight: 1.3 }}>{p}</span>
              <span style={{ color: theme.text, opacity: 0.6, fontSize: 11, marginTop: 3 }}>{LOREM_SHORT.slice(0, 34)}…</span>
              <div style={{ marginTop: "auto", paddingTop: 10, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ color: theme.accent, fontWeight: 800, fontSize: 15 }}>{price(i)}</span>
                <span style={{ background: theme.button, color: theme.buttonText, borderRadius: theme.radius / 1.5, padding: "5px 10px", fontSize: 11, fontWeight: 700 }}>
                  Add
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Pagination */}
      <div style={{ display: "flex", justifyContent: "center", gap: 8, paddingBottom: t.sectionY }}>
        {[1, 2, 3, 4].map((n) => (
          <span
            key={n}
            style={{
              width: 30,
              height: 30,
              borderRadius: theme.radius / 1.5,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 12,
              fontWeight: 700,
              background: n === 1 ? theme.button : surface,
              color: n === 1 ? theme.buttonText : theme.text,
            }}
          >
            {n}
          </span>
        ))}
      </div>

      <Footer theme={theme} brand={brand} />
    </div>
  );
}

function ProductMockup({ theme, brand, t }: { theme: Theme; brand: string; t: Tokens }) {
  const surface = lum(theme.pageBg) > 0.6 ? "rgba(0,0,0,0.04)" : "rgba(255,255,255,0.07)";
  const tabs = ["Description", "Specifications", "Reviews", "Shipping"];
  return (
    <div style={{ background: theme.pageBg, fontFamily: theme.font }}>
      <Nav theme={theme} brand={brand} />

      <div style={{ padding: `${t.pad}px ${t.pad}px 0` }}>
        <span style={{ color: theme.text, opacity: 0.55, fontSize: 12 }}>Home / Products / Lorem Ipsum 4500</span>
      </div>

      {/* Gallery + buy box */}
      <div style={{ padding: `${t.gap}px ${t.pad}px ${t.sectionY}px`, display: "grid", gridTemplateColumns: "1fr 1fr", gap: t.gap }}>
        <div>
          <Img theme={theme} style={{ height: 280, marginBottom: 12 }} />
          <div style={{ display: "flex", gap: 10 }}>
            {[0, 1, 2, 3].map((i) => (
              <Img key={i} theme={theme} style={{ width: 64, height: 64 }} />
            ))}
          </div>
        </div>
        <div>
          <div style={{ color: theme.heroText, fontWeight: 800, fontSize: 30, lineHeight: 1.15 }}>Lorem Ipsum 4500</div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10 }}>
            <span style={{ color: theme.accent, fontSize: 14 }}>★★★★☆</span>
            <span style={{ color: theme.text, opacity: 0.6, fontSize: 12 }}>128 reviews</span>
          </div>
          <div style={{ color: theme.accent, fontWeight: 800, fontSize: 30, marginTop: 14 }}>{price(3)}</div>
          <p style={{ color: theme.text, opacity: 0.72, fontSize: 13.5, lineHeight: 1.65, marginTop: 14 }}>{LOREM_LONG}</p>

          {/* Options */}
          <div style={{ marginTop: 18 }}>
            <span style={{ color: theme.text, fontWeight: 700, fontSize: 12 }}>Variant</span>
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              {["S", "M", "L", "XL"].map((s, i) => (
                <span
                  key={s}
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: theme.radius / 1.5,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 12,
                    fontWeight: 700,
                    background: i === 1 ? theme.button : surface,
                    color: i === 1 ? theme.buttonText : theme.text,
                  }}
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", gap: 12, marginTop: 22 }}>
            <span style={{ background: theme.button, color: theme.buttonText, borderRadius: theme.radius, padding: "13px 28px", fontWeight: 800, fontSize: 14, flex: 1, textAlign: "center" }}>
              Add to Cart
            </span>
            <span style={{ border: `1.5px solid ${theme.text}55`, color: theme.text, borderRadius: theme.radius, padding: "13px 18px", fontWeight: 700, fontSize: 14 }}>
              ♡
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ padding: `0 ${t.pad}px ${t.sectionY}px` }}>
        <div style={{ display: "flex", gap: 22, borderBottom: `1px solid ${theme.text}22`, paddingBottom: 10 }}>
          {tabs.map((tab, i) => (
            <span
              key={tab}
              style={{
                color: i === 0 ? theme.accent : theme.text,
                opacity: i === 0 ? 1 : 0.6,
                fontWeight: 700,
                fontSize: 13,
                borderBottom: i === 0 ? `2px solid ${theme.accent}` : "none",
                paddingBottom: 8,
              }}
            >
              {tab}
            </span>
          ))}
        </div>
        <p style={{ color: theme.text, opacity: 0.72, fontSize: 13.5, lineHeight: 1.7, marginTop: 16, maxWidth: 720 }}>{LOREM_LONG}</p>
      </div>

      {/* Related */}
      <div style={{ background: surface, padding: `${t.sectionY}px ${t.pad}px` }}>
        <div style={{ color: theme.text, fontWeight: 800, fontSize: 20, marginBottom: 18 }}>You may also like</div>
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${t.cols}, 1fr)`, gap: t.gap }}>
          {PRODUCTS.slice(0, t.cols).map((p, i) => (
            <div key={p} style={{ background: theme.pageBg, borderRadius: theme.radius, padding: 12 }}>
              <Img theme={theme} style={{ height: 90, marginBottom: 10 }} />
              <span style={{ color: theme.text, fontWeight: 700, fontSize: 13 }}>{p}</span>
              <div style={{ color: theme.accent, fontWeight: 800, fontSize: 14, marginTop: 4 }}>{price(i)}</div>
            </div>
          ))}
        </div>
      </div>

      <Footer theme={theme} brand={brand} />
    </div>
  );
}

/* ------------------------------- spec export ------------------------------- */

/** Markdown describing the generated mockups, folded into the Cursor prompt. */
export function describeMockups(answers: Answers, company?: string): string {
  const theme = deriveTheme(answers);
  const brand = company?.trim() || "the brand";
  const role = (label: string, hex: string) => `- ${label}: \`${hex}\``;
  return `## Page Mockups & Layout Structure

These page mockups were generated from the questionnaire answers and reflect the approved direction. Build the real pages to match this structure and apply the design tokens above. Replace all lorem ipsum with real content.

### Resolved layout tokens
- Layout density: **${theme.density}** (airy = generous whitespace, dense = compact/efficient)
- Corner radius: **${theme.radius}px** on cards, buttons, and inputs
- Body/heading font: **${theme.fontFamily ?? "system default"}**
- Imagery mood gradient (for placeholder/empty media): \`${theme.imageFrom}\` -> \`${theme.imageTo}\`

### Color roles (map every element to a role, never hardcode)
${role("Page background", theme.pageBg)}
${role("Header / nav background", theme.navBg)}
${role("Primary button / CTA", theme.button)}
${role("Body text & headings", theme.text)}
${role("Accent (links, prices, highlights)", theme.accent)}

### Home page
- Sticky header: logo (${brand} initial badge in accent), primary nav (Products, Solutions, Resources, About), prominent "Get a Quote" CTA.
- Hero: eyebrow keyword chips, large headline, supporting paragraph, primary + outline CTA, hero image on the right.
- Category strip: ${theme.density === "airy" ? 3 : 4} category tiles with image + label.
- Feature section ("Why choose ${brand}"): 3 columns, each with an accent icon tile, title, and short paragraph.
- Full-width accent CTA banner with a contrasting button.
- Multi-column footer (Company / Products / Support / Legal) on the nav background color.

### Category / listing page
- Breadcrumb, category title, supporting line, and a row of filter pills (active pill uses the button color).
- Two-column body: left filter sidebar (checkbox groups: Category, Price, Brand), right responsive product grid (${theme.density === "airy" ? 3 : 4} columns).
- Each product card: image, title, one-line description, accent-colored price, and an "Add" button.
- Centered numbered pagination (active page uses the button color).

### Product detail page
- Breadcrumb.
- Two-column: left gallery (large image + 4 thumbnails), right buy box.
- Buy box: title, star rating + review count, accent price, description, variant selector chips, full-width "Add to Cart" + wishlist button.
- Tabbed section (Description / Specifications / Reviews / Shipping) with the active tab underlined in the accent color.
- "You may also like" related-products grid on a tinted surface.

### Shared rules
- Cards sit on a subtle tinted "surface" derived from the page background (~4% black on light, ~7% white on dark).
- All buttons and cards use the ${theme.radius}px radius. CTAs always use the primary button color; outline buttons inherit the text color.
- Maintain the ${theme.density} density rhythm consistently across all three page types.`;
}

/* -------------------------------- component -------------------------------- */

type Tab = "home" | "category" | "product";
const TABS: { id: Tab; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "category", label: "Category" },
  { id: "product", label: "Product" },
];

export default function PageMockups({ answers, company }: { answers: Answers; company?: string }) {
  const [tab, setTab] = useState<Tab>("home");
  const theme = deriveTheme(answers);
  const t = tokensFor(theme);
  useGoogleFont(theme.fontFamily);

  const brand = company?.trim() || "Your Brand";
  const words = (typeof answers.three_words === "string" ? answers.three_words : "")
    .split(/[,/]/)
    .map((w) => w.trim())
    .filter(Boolean)
    .slice(0, 3);

  const url =
    tab === "home"
      ? `${brand.toLowerCase().replace(/\s+/g, "")}.com`
      : tab === "category"
      ? `${brand.toLowerCase().replace(/\s+/g, "")}.com/products`
      : `${brand.toLowerCase().replace(/\s+/g, "")}.com/products/lorem-ipsum-4500`;

  return (
    <div>
      {/* Tab switcher */}
      <div className="mb-4 inline-flex rounded-full border border-slate-200 bg-slate-50 p-1">
        {TABS.map((x) => (
          <button
            key={x.id}
            onClick={() => setTab(x.id)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
              tab === x.id ? "bg-indigo-600 text-white shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {x.label}
          </button>
        ))}
      </div>

      {/* Browser frame */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-lg ring-1 ring-slate-900/5">
        <div className="flex items-center gap-1.5 border-b border-slate-200 bg-slate-100 px-4 py-2.5">
          <span className="h-3 w-3 rounded-full bg-rose-400" />
          <span className="h-3 w-3 rounded-full bg-amber-400" />
          <span className="h-3 w-3 rounded-full bg-emerald-400" />
          <span className="ml-3 flex-1 truncate rounded-md bg-white px-3 py-1 text-xs text-slate-400">{url}</span>
        </div>

        {tab === "home" && <HomeMockup theme={theme} brand={brand} words={words} t={t} />}
        {tab === "category" && <CategoryMockup theme={theme} brand={brand} t={t} />}
        {tab === "product" && <ProductMockup theme={theme} brand={brand} t={t} />}
      </div>

      <p className="mt-3 text-center text-xs text-slate-400">
        Themed from your answers · {theme.fontFamily ?? "default font"} · {theme.density} density · placeholder copy
      </p>
    </div>
  );
}
