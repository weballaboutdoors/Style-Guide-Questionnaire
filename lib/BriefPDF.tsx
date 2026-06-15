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
const SLATE_700 = "#334155";
const SLATE_500 = "#64748b";
const SLATE_200 = "#e2e8f0";
const SLATE_50 = "#f8fafc";
const WHITE = "#ffffff";

/**
 * paddingBottom: 72 — leaves room for the 30px fixed footer + breathing space.
 * paddingTop: 72 — leaves room for the 30px fixed header + breathing space.
 * Without this, fixed elements overlap the content area.
 */
const styles = StyleSheet.create({
  page: {
    fontFamily: FONT,
    backgroundColor: WHITE,
    paddingTop: 72,
    paddingBottom: 72,
    paddingHorizontal: 48,
  },
  coverPage: {
    fontFamily: FONT,
    backgroundColor: INDIGO,
    padding: 64,
  },

  // Cover
  coverTop: { flex: 1 },
  coverBadge: { fontSize: 9, color: WHITE, opacity: 0.7, textTransform: "uppercase", letterSpacing: 2, marginBottom: 24 },
  coverTitle: { fontFamily: FONT_BOLD, fontSize: 30, color: WHITE, lineHeight: 1.25, marginBottom: 16 },
  coverSubtitle: { fontSize: 12, color: WHITE, opacity: 0.8, lineHeight: 1.6, maxWidth: 380 },
  coverBottom: { borderTopWidth: 1, borderTopColor: WHITE, borderTopStyle: "solid", paddingTop: 20, marginTop: 40, opacity: 0.75 },
  coverMetaText: { fontSize: 10, color: WHITE, marginBottom: 3 },

  // Fixed header (repeats on every content page)
  pageHeader: {
    position: "absolute",
    top: 20,
    left: 48,
    right: 48,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 0.5,
    borderBottomColor: SLATE_200,
    borderBottomStyle: "solid",
    paddingBottom: 8,
  },
  pageHeaderTitle: { fontFamily: FONT_BOLD, fontSize: 8, color: SLATE_500, textTransform: "uppercase", letterSpacing: 1 },

  // Fixed footer (repeats on every content page)
  pageFooter: {
    position: "absolute",
    bottom: 20,
    left: 48,
    right: 48,
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 0.5,
    borderTopColor: SLATE_200,
    borderTopStyle: "solid",
    paddingTop: 8,
  },
  pageFooterText: { fontSize: 8, color: SLATE_500 },

  // Section card — no wrap:false so long sections flow across pages naturally
  sectionCard: {
    backgroundColor: SLATE_50,
    borderRadius: 6,
    padding: 18,
    marginBottom: 14,
    borderLeftWidth: 3,
    borderLeftColor: INDIGO,
    borderLeftStyle: "solid",
  },
  sectionHeader: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  sectionNumber: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: INDIGO,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 9,
  },
  sectionNumberText: { fontFamily: FONT_BOLD, fontSize: 8, color: WHITE },
  sectionTitle: { fontFamily: FONT_BOLD, fontSize: 9, color: INDIGO, textTransform: "uppercase", letterSpacing: 1.2, flex: 1 },

  // Body text
  paragraph: { fontSize: 10, color: SLATE_700, lineHeight: 1.65, marginBottom: 5 },
  bulletRow: { flexDirection: "row", marginBottom: 4, paddingRight: 4 },
  bulletDot: { width: 12, fontSize: 10, color: INDIGO },
  bulletText: { flex: 1, fontSize: 10, color: SLATE_700, lineHeight: 1.65 },
  numberedRow: { flexDirection: "row", marginBottom: 4, paddingRight: 4 },
  numberedNum: { fontFamily: FONT_BOLD, width: 20, fontSize: 10, color: INDIGO },
  numberedText: { flex: 1, fontSize: 10, color: SLATE_700, lineHeight: 1.65 },

  // Color swatch
  swatchRow: { flexDirection: "row", alignItems: "center", marginTop: 3, marginBottom: 3, marginLeft: 12 },
  swatch: { width: 14, height: 14, borderRadius: 3, marginRight: 7, borderWidth: 0.5, borderColor: SLATE_200, borderStyle: "solid" },
  swatchLabel: { fontSize: 8, fontFamily: "Courier", color: SLATE_500 },
});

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

/**
 * Same normalisation as the web page — join orphaned hex lines back onto their
 * parent line, strip empty parens, collapse extra spaces.
 */
function normalizeBody(body: string): string {
  return body
    .replace(/\(\s*\n\s*(#[0-9A-Fa-f]{6}|#[0-9A-Fa-f]{3})\s*\n\s*\)/g, "($1)")
    .replace(/([^\n]+)\n\s*(#[0-9A-Fa-f]{6}|#[0-9A-Fa-f]{3})\s*\n/g, "$1 $2\n")
    .replace(/\(\s*\)/g, "")
    .replace(/[ \t]{2,}/g, " ");
}

function RenderBody({ body }: { body: string }) {
  const lines = normalizeBody(body).split("\n").filter(Boolean);
  return (
    <>
      {lines.map((line, i) => {
        const clean = line.replace(/\*\*/g, "").trim();

        if (/^[-•*]\s/.test(clean)) {
          const content = clean.replace(/^[-•*]\s/, "");
          const hexes = extractHexCodes(content);
          return (
            <View key={i} style={styles.bulletRow}>
              <Text style={styles.bulletDot}>•  </Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.bulletText}>{content.replace(/#[0-9A-Fa-f]{3,6}/g, "").trim()}</Text>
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

        const hexes = extractHexCodes(clean);
        return (
          <View key={i}>
            <Text style={styles.paragraph}>{clean.replace(/#[0-9A-Fa-f]{3,6}/g, "").trim()}</Text>
            {hexes.map((hex, hi) => (
              <View key={hi} style={styles.swatchRow}>
                <View style={[styles.swatch, { backgroundColor: hex }]} />
                <Text style={styles.swatchLabel}>{hex}</Text>
              </View>
            ))}
          </View>
        );
      })}
    </>
  );
}

function SectionCard({ section, index }: { section: Section; index: number }) {
  return (
    // No wrap={false} — lets long sections break across pages cleanly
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
      {/* Cover Page */}
      <Page size="A4" style={styles.coverPage}>
        <View style={styles.coverTop}>
          <Text style={styles.coverBadge}>Brand Discovery Output</Text>
          <Text style={styles.coverTitle}>Website Brand{"\n"}& Style Guide</Text>
          <Text style={styles.coverSubtitle}>
            AI-generated creative brief based on executive questionnaire responses.
            Use this document to align your design and development team before beginning the build.
          </Text>
        </View>
        <View style={styles.coverBottom}>
          {company ? <Text style={styles.coverMetaText}>{company}</Text> : null}
          {respondentName ? <Text style={styles.coverMetaText}>Prepared for {respondentName}</Text> : null}
          <Text style={styles.coverMetaText}>{generatedAt}</Text>
        </View>
      </Page>

      {/* Content Pages */}
      <Page size="A4" style={styles.page}>
        {/* Fixed header — repeats on every page, sits above paddingTop area */}
        <View style={styles.pageHeader} fixed>
          <Text style={styles.pageHeaderTitle}>Website Brand & Style Guide</Text>
          {company ? <Text style={styles.pageHeaderTitle}>{company}</Text> : null}
        </View>

        {sections.map((s, i) => (
          <SectionCard key={i} section={s} index={i} />
        ))}

        {/* Fixed footer — repeats on every page, sits below paddingBottom area */}
        <View style={styles.pageFooter} fixed>
          <Text style={styles.pageFooterText}>Confidential · Generated {generatedAt}</Text>
          <Text
            style={styles.pageFooterText}
            render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`}
          />
        </View>
      </Page>
    </Document>
  );
}
