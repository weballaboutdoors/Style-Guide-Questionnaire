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

const INDIGO = "#4f46e5";
const SLATE_900 = "#0f172a";
const SLATE_700 = "#334155";
const SLATE_500 = "#64748b";
const SLATE_200 = "#e2e8f0";
const SLATE_50 = "#f8fafc";
const WHITE = "#ffffff";

// A4 = 595pt wide. Horizontal padding 40 each side = 515pt content width.
// paddingBottom: 52 leaves room for the page-number Text at absolute bottom: 24.
const styles = StyleSheet.create({
  // ── Content pages ──────────────────────────────────────────────────────────
  page: {
    fontFamily: FONT,
    backgroundColor: WHITE,
    paddingHorizontal: 40,
    paddingTop: 0,      // header View handles top space in normal flow
    paddingBottom: 52,  // keeps content above the absolute page-number line
  },

  // Fixed header — in normal flow so it doesn't collide with content.
  // `fixed` means it repeats on every page as the first child.
  pageHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 18,
    paddingBottom: 10,
    marginBottom: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: SLATE_200,
    borderBottomStyle: "solid",
  },
  pageHeaderTitle: {
    fontFamily: FONT_BOLD,
    fontSize: 8,
    color: SLATE_500,
    textTransform: "uppercase",
    letterSpacing: 1,
  },

  // Absolute page number — anchored to physical page bottom, outside flow.
  // With paddingBottom: 52 the content ends 52pt from physical bottom,
  // so bottom: 24 (inside padding zone) never overlaps content.
  pageNum: {
    position: "absolute",
    bottom: 18,
    left: 40,
    right: 40,
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 0.5,
    borderTopColor: SLATE_200,
    borderTopStyle: "solid",
    paddingTop: 6,
  },
  pageNumText: { fontSize: 8, color: SLATE_500 },

  // ── Cover page ─────────────────────────────────────────────────────────────
  coverPage: {
    fontFamily: FONT,
    backgroundColor: INDIGO,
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
  coverSubtitle: {
    fontSize: 12,
    color: WHITE,
    opacity: 0.8,
    lineHeight: 1.55,
  },
  coverDivider: {
    borderTopWidth: 1,
    borderTopColor: WHITE,
    borderTopStyle: "solid",
    marginTop: 48,
    paddingTop: 20,
    opacity: 0.7,
  },
  coverMetaText: { fontSize: 10, color: WHITE, marginBottom: 3 },

  // ── Section cards ──────────────────────────────────────────────────────────
  sectionCard: {
    backgroundColor: SLATE_50,
    borderRadius: 5,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 3,
    borderLeftColor: INDIGO,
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
    backgroundColor: INDIGO,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  sectionNumberText: { fontFamily: FONT_BOLD, fontSize: 8, color: WHITE },
  sectionTitle: {
    fontFamily: FONT_BOLD,
    fontSize: 9,
    color: INDIGO,
    textTransform: "uppercase",
    letterSpacing: 1.2,
    flex: 1,
  },

  // ── Body text ──────────────────────────────────────────────────────────────
  paragraph: {
    fontSize: 10,
    color: SLATE_700,
    lineHeight: 1.6,
    marginBottom: 5,
  },
  bulletRow: {
    flexDirection: "row",
    marginBottom: 4,
  },
  bulletDot: { width: 14, fontSize: 10, color: INDIGO },
  bulletText: { flex: 1, fontSize: 10, color: SLATE_700, lineHeight: 1.6 },
  numberedRow: {
    flexDirection: "row",
    marginBottom: 4,
  },
  numberedNum: { fontFamily: FONT_BOLD, width: 20, fontSize: 10, color: INDIGO },
  numberedText: { flex: 1, fontSize: 10, color: SLATE_700, lineHeight: 1.6 },
  subheading: {
    fontFamily: FONT_BOLD,
    fontSize: 10,
    color: SLATE_900,
    marginBottom: 4,
    marginTop: 6,
  },

  // ── Color swatches ─────────────────────────────────────────────────────────
  swatchRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
    marginBottom: 4,
    marginLeft: 14,
  },
  swatch: {
    width: 13,
    height: 13,
    borderRadius: 3,
    marginRight: 6,
    borderWidth: 0.5,
    borderColor: SLATE_200,
    borderStyle: "solid",
  },
  swatchLabel: { fontSize: 8, fontFamily: "Courier", color: SLATE_500 },
});

// ── Helpers ─────────────────────────────────────────────────────────────────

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

/** Pull orphaned hex codes back onto the same line as their label, strip empty parens. */
function normalizeBody(body: string): string {
  return body
    .replace(/\(\s*\n\s*(#[0-9A-Fa-f]{6}|#[0-9A-Fa-f]{3})\s*\n\s*\)/g, "($1)")
    .replace(/([^\n]+)\n\s*(#[0-9A-Fa-f]{6}|#[0-9A-Fa-f]{3})\s*\n/g, "$1 $2\n")
    .replace(/\(\s*\)/g, "")
    .replace(/[ \t]{2,}/g, " ");
}

// ── Body renderer ────────────────────────────────────────────────────────────

function RenderBody({ body }: { body: string }) {
  const lines = normalizeBody(body).split("\n").filter(Boolean);
  return (
    // Wrapping in a View (not a fragment) is safer with react-pdf layout engine
    <View>
      {lines.map((line, i) => {
        const clean = line.replace(/\*\*/g, "").trim();

        // Bullet
        if (/^[-•*]\s/.test(clean)) {
          const content = clean.replace(/^[-•*]\s/, "");
          const hexes = extractHexCodes(content);
          const displayText = content.replace(/#[0-9A-Fa-f]{3,6}/g, "").replace(/\(\s*\)/g, "").trim();
          return (
            <View key={i} style={styles.bulletRow}>
              <Text style={styles.bulletDot}>•</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.bulletText}>{displayText}</Text>
                {hexes.map((hex, hi) => (
                  <View key={hi} style={styles.swatchRow}>
                    <View style={[styles.swatch, { backgroundColor: hex }]} />
                    <Text style={styles.swatchLabel}>{hex}</Text>
                  </View>
                ))}
              </View>
            </View>
          );
        }

        // Numbered list
        if (/^\d+\.\s/.test(clean)) {
          const match = clean.match(/^(\d+)\.\s(.*)/);
          if (match) {
            return (
              <View key={i} style={styles.numberedRow}>
                <Text style={styles.numberedNum}>{match[1]}.</Text>
                <Text style={styles.numberedText}>{match[2]}</Text>
              </View>
            );
          }
        }

        // Sub-heading (markdown ### or ##)
        if (/^#{1,3}\s/.test(clean)) {
          return <Text key={i} style={styles.subheading}>{clean.replace(/^#{1,3}\s/, "")}</Text>;
        }

        // Plain paragraph — extract hex swatches as a separate row beneath
        const hexes = extractHexCodes(clean);
        const displayText = clean.replace(/#[0-9A-Fa-f]{3,6}/g, "").replace(/\(\s*\)/g, "").trim();
        return (
          <View key={i}>
            <Text style={styles.paragraph}>{displayText}</Text>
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

// ── Section card ─────────────────────────────────────────────────────────────

function SectionCard({ section, index }: { section: Section; index: number }) {
  return (
    <View style={styles.sectionCard}>
      {/* Keep header + at least one line of content together */}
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

// ── Main component ────────────────────────────────────────────────────────────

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
      {/* ── Cover ────────────────────────────────────────────────────────── */}
      <Page size="A4" style={styles.coverPage}>
        <View>
          <Text style={styles.coverBadge}>Brand Discovery Output</Text>
          <Text style={styles.coverTitle}>Website Brand{"\n"}& Style Guide</Text>
          <Text style={styles.coverSubtitle}>
            AI-generated creative brief based on executive questionnaire responses.
            Use this document to align your design and development team before beginning the build.
          </Text>
        </View>
        <View style={styles.coverDivider}>
          {company ? <Text style={styles.coverMetaText}>{company}</Text> : null}
          {respondentName ? <Text style={styles.coverMetaText}>Prepared for {respondentName}</Text> : null}
          <Text style={styles.coverMetaText}>{generatedAt}</Text>
        </View>
      </Page>

      {/* ── Content pages ────────────────────────────────────────────────── */}
      <Page size="A4" style={styles.page}>
        {/*
          Header is in NORMAL FLOW with `fixed`.
          react-pdf repeats it at the top of every page without absolute positioning,
          so it never collides with content below it.
        */}
        <View style={styles.pageHeader} fixed>
          <Text style={styles.pageHeaderTitle}>Website Brand & Style Guide</Text>
          {company ? <Text style={styles.pageHeaderTitle}>{company}</Text> : null}
        </View>

        {sections.map((s, i) => (
          <SectionCard key={i} section={s} index={i} />
        ))}

        {/*
          Page number: absolute Text anchored to the physical page bottom.
          paddingBottom: 52 on the page ensures content ends well above this.
          Using a View so we can add the top border line.
        */}
        <View style={styles.pageNum} fixed>
          <Text style={styles.pageNumText}>Confidential · Generated {generatedAt}</Text>
          <Text
            style={styles.pageNumText}
            render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`}
          />
        </View>
      </Page>
    </Document>
  );
}
