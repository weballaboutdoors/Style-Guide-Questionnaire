import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";

const FONT = "Helvetica";
const FONT_BOLD = "Helvetica-Bold";

const ACCENT = "#005c5c"; // Seattle Mariners Northwest Green
const SLATE_900 = "#0f172a";
const SLATE_700 = "#334155";
const SLATE_500 = "#64748b";
const SLATE_200 = "#e2e8f0";
const SLATE_50 = "#f8fafc";
const WHITE = "#ffffff";

/**
 * Layout strategy
 * ───────────────
 * • <Page> has NO vertical padding so that `position:"absolute"` coords
 *   are always relative to the physical page edges (react-pdf/yoga behaviour).
 * • A `contentWrap` View carries the real padding (marginTop / marginBottom).
 *   marginTop/Bottom only apply to the first/last slice of a multi-page View,
 *   so we also set Page paddingTop/paddingBottom equal to those margins so
 *   every page's content area starts and ends in the right place.
 * • Header  – absolute, fixed, top:18   (above paddingTop:56 content zone)
 * • Footer  – absolute, fixed, bottom:18 (below paddingBottom:48 content zone)
 */
const PAGE_PAD_H = 44;
const PAGE_PAD_TOP = 56;   // must be > header height (~34pt)
const PAGE_PAD_BOT = 48;   // must be > footer height (~24pt)

const styles = StyleSheet.create({
  // ── Page ──────────────────────────────────────────────────────────────────
  page: {
    fontFamily: FONT,
    backgroundColor: WHITE,
    paddingTop: PAGE_PAD_TOP,
    paddingBottom: PAGE_PAD_BOT,
    paddingHorizontal: PAGE_PAD_H,
  },

  // ── Fixed header – absolute, positioned from physical page top ────────────
  pageHeader: {
    position: "absolute",
    top: 16,
    left: PAGE_PAD_H,
    right: PAGE_PAD_H,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 0.5,
    borderBottomColor: SLATE_200,
    borderBottomStyle: "solid",
    paddingBottom: 7,
  },
  pageHeaderText: {
    fontFamily: FONT_BOLD,
    fontSize: 8,
    color: SLATE_500,
    textTransform: "uppercase",
    letterSpacing: 1,
  },

  // ── Fixed footer – absolute, positioned from physical page bottom ─────────
  pageFooter: {
    position: "absolute",
    bottom: 14,
    left: PAGE_PAD_H,
    right: PAGE_PAD_H,
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 0.5,
    borderTopColor: SLATE_200,
    borderTopStyle: "solid",
    paddingTop: 6,
  },
  pageFooterText: { fontSize: 8, color: SLATE_500 },

  // ── Cover ─────────────────────────────────────────────────────────────────
  coverPage: {
    fontFamily: FONT,
    backgroundColor: ACCENT,
    padding: 60,
    flexDirection: "column",
    justifyContent: "space-between",
  },
  coverBadge: {
    fontSize: 9,
    color: WHITE,
    opacity: 0.7,
    textTransform: "uppercase",
    letterSpacing: 2,
    marginBottom: 20,
  },
  coverTitle: {
    fontFamily: FONT_BOLD,
    fontSize: 30,
    color: WHITE,
    lineHeight: 1.25,
    marginBottom: 14,
  },
  coverSubtitle: { fontSize: 12, color: WHITE, opacity: 0.8, lineHeight: 1.55 },
  coverDivider: {
    borderTopWidth: 1,
    borderTopColor: WHITE,
    borderTopStyle: "solid",
    marginTop: 48,
    paddingTop: 20,
    opacity: 0.7,
  },
  coverMetaText: { fontSize: 10, color: WHITE, marginBottom: 3 },

  // ── Section cards ─────────────────────────────────────────────────────────
  sectionCard: {
    backgroundColor: SLATE_50,
    borderRadius: 5,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 3,
    borderLeftColor: ACCENT,
    borderLeftStyle: "solid",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionNumber: {
    width: 19,
    height: 19,
    borderRadius: 10,
    backgroundColor: ACCENT,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  sectionNumberText: { fontFamily: FONT_BOLD, fontSize: 8, color: WHITE },
  sectionTitle: {
    fontFamily: FONT_BOLD,
    fontSize: 9,
    color: ACCENT,
    textTransform: "uppercase",
    letterSpacing: 1.2,
    flex: 1,
  },

  // ── Body text ──────────────────────────────────────────────────────────────
  paragraph: { fontSize: 10, color: SLATE_700, lineHeight: 1.6, marginBottom: 4 },
  subheading: {
    fontFamily: FONT_BOLD,
    fontSize: 10,
    color: SLATE_900,
    marginBottom: 4,
    marginTop: 6,
  },
  // Plain indented Text — no flex row, avoids react-pdf text height mis-calc
  bulletText: { fontSize: 10, color: SLATE_700, lineHeight: 1.6, marginBottom: 4, paddingLeft: 10 },
  numberedText: { fontSize: 10, color: SLATE_700, lineHeight: 1.6, marginBottom: 4, paddingLeft: 10 },

  // ── Color swatches ────────────────────────────────────────────────────────
  swatchRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 1,
    marginBottom: 5,
    marginLeft: 10,
  },
  swatch: {
    width: 14,
    height: 14,
    borderRadius: 3,
    marginRight: 7,
    borderWidth: 0.5,
    borderColor: SLATE_200,
    borderStyle: "solid",
  },
  swatchLabel: { fontSize: 9, fontFamily: "Courier", color: SLATE_500 },
});

// ── Helpers ──────────────────────────────────────────────────────────────────

interface Section { title: string; body: string }

function parseSections(text: string): Section[] {
  const parts = text.split(/^===\s*/m).filter(Boolean);
  return parts.map((p) => {
    const nl = p.indexOf("\n");
    if (nl === -1) return { title: p.trim(), body: "" };
    return { title: p.slice(0, nl).trim(), body: p.slice(nl + 1).trim() };
  });
}

function extractHexCodes(text: string): string[] {
  return text.match(/#[0-9A-Fa-f]{6}|#[0-9A-Fa-f]{3}/g) ?? [];
}

function normalizeBody(body: string): string {
  return body
    .replace(/\(\s*\n\s*(#[0-9A-Fa-f]{6}|#[0-9A-Fa-f]{3})\s*\n\s*\)/g, "($1)")
    .replace(/([^\n]+)\n\s*(#[0-9A-Fa-f]{6}|#[0-9A-Fa-f]{3})\s*\n/g, "$1 $2\n")
    .replace(/\(\s*\)/g, "")
    .replace(/[ \t]{2,}/g, " ");
}

// ── Body renderer ─────────────────────────────────────────────────────────────

function RenderBody({ body }: { body: string }) {
  const lines = normalizeBody(body).split("\n").filter(Boolean);
  return (
    <View>
      {lines.map((line, i) => {
        const clean = line.replace(/\*\*/g, "").trim();

        // ── Bullet ──────────────────────────────────────────────────────────
        // Plain indented Text — no flex row (avoids react-pdf height mis-calc).
        // Keep hex codes IN the text so they read inline with the color name,
        // then show a swatch chip below purely as a visual reference.
        if (/^[-•*]\s/.test(clean)) {
          const content = clean.replace(/^[-•*]\s/, "");
          const hexes = extractHexCodes(content);
          const display = content.replace(/\(\s*\)/g, "").trim();
          return (
            <View key={i}>
              <Text style={styles.bulletText}>{"• " + display}</Text>
              {hexes.map((hex, hi) => (
                <View key={hi} style={styles.swatchRow}>
                  <View style={[styles.swatch, { backgroundColor: hex }]} />
                  <Text style={styles.swatchLabel}>{hex}</Text>
                </View>
              ))}
            </View>
          );
        }

        // ── Numbered list ────────────────────────────────────────────────────
        if (/^\d+\.\s/.test(clean)) {
          const match = clean.match(/^(\d+)\.\s(.*)/);
          if (match) {
            return (
              <Text key={i} style={styles.numberedText}>
                {match[1] + ". " + match[2]}
              </Text>
            );
          }
        }

        // ── Sub-heading ──────────────────────────────────────────────────────
        if (/^#{1,3}\s/.test(clean)) {
          return (
            <Text key={i} style={styles.subheading}>
              {clean.replace(/^#{1,3}\s/, "")}
            </Text>
          );
        }

        // ── Plain paragraph + optional color swatches ────────────────────────
        // Keep hex codes in the text display (so "Violet – #4f46e5" reads naturally),
        // then show a swatch chip below as a visual color reference.
        const hexes = extractHexCodes(clean);
        const display = clean.replace(/\(\s*\)/g, "").trim();
        return (
          <View key={i}>
            <Text style={styles.paragraph}>{display}</Text>
            {hexes.map((hex, hi) => (
              <View key={hi} style={styles.swatchRow}>
                <View style={[styles.swatch, { backgroundColor: hex }]} />
                <Text style={styles.swatchLabel}>{hex}</Text>
              </View>
            ))}
          </View>
        );
      })}
    </View>
  );
}

// ── Section card ──────────────────────────────────────────────────────────────

function SectionCard({ section, index }: { section: Section; index: number }) {
  return (
    // No wrap={false} on the card itself — long sections flow across pages.
    // wrap={false} on the header row only so the title never orphans alone.
    <View style={styles.sectionCard}>
      <View style={styles.sectionHeader} wrap={false}>
        <View style={styles.sectionNumber}>
          <Text style={styles.sectionNumberText}>{index + 1}</Text>
        </View>
        <Text style={styles.sectionTitle}>{section.title}</Text>
      </View>
      <RenderBody body={section.body} />
    </View>
  );
}

// ── Document ──────────────────────────────────────────────────────────────────

interface BriefPDFProps {
  completion: string;
  respondentName?: string;
  company?: string;
  generatedAt: string;
}

export function BriefPDF({ completion, respondentName, company, generatedAt }: BriefPDFProps) {
  const sections = parseSections(completion);

  return (
    <Document title="Website Brand & Style Guide" author={respondentName ?? "Executive Team"}>
      {/* ── Cover ─────────────────────────────────────────────────────────── */}
      <Page size="A4" style={styles.coverPage}>
        <View>
          <Text style={styles.coverBadge}>Brand Discovery Output</Text>
          <Text style={styles.coverTitle}>Website Brand{"\n"}& Style Guide</Text>
          <Text style={styles.coverSubtitle}>
            AI-generated creative brief based on executive questionnaire responses.
            Use this document to align your design team before the build.
          </Text>
        </View>
        <View style={styles.coverDivider}>
          {company ? <Text style={styles.coverMetaText}>{company}</Text> : null}
          {respondentName ? <Text style={styles.coverMetaText}>Prepared for {respondentName}</Text> : null}
          <Text style={styles.coverMetaText}>{generatedAt}</Text>
        </View>
      </Page>

      {/* ── Content pages ─────────────────────────────────────────────────── */}
      <Page size="A4" style={styles.page}>
        {/*
         * Header: absolute + fixed.
         * `top: 16` is measured from the PHYSICAL page top because the Page has
         * no border/margin of its own — the absolute reference box IS the page.
         * paddingTop: 56 on the Page keeps all normal-flow content below ~36pt
         * (where the header ends), leaving a clear gap.
         */}
        <View style={styles.pageHeader} fixed>
          <Text style={styles.pageHeaderText}>Website Brand & Style Guide</Text>
          {company ? <Text style={styles.pageHeaderText}>{company}</Text> : null}
        </View>

        {sections.map((s, i) => (
          <SectionCard key={i} section={s} index={i} />
        ))}

        {/*
         * Footer: absolute + fixed.
         * `bottom: 14` measured from physical page bottom.
         * paddingBottom: 48 keeps content above ~38pt from bottom.
         */}
        <View style={styles.pageFooter} fixed>
          <Text style={styles.pageFooterText}>Confidential · {generatedAt}</Text>
          <Text
            style={styles.pageFooterText}
            render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`}
          />
        </View>
      </Page>
    </Document>
  );
}
