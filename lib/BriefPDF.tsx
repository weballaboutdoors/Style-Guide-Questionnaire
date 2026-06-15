import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from "@react-pdf/renderer";

Font.register({
  family: "Inter",
  fonts: [
    { src: "https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiJ-Ek-_EeA.woff", fontWeight: 400 },
    { src: "https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuGKYAZ9hiJ-Ek-_EeA.woff", fontWeight: 600 },
    { src: "https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuFuYAZ9hiJ-Ek-_EeA.woff", fontWeight: 700 },
  ],
});

const INDIGO = "#4f46e5";
const SLATE_900 = "#0f172a";
const SLATE_700 = "#334155";
const SLATE_500 = "#64748b";
const SLATE_200 = "#e2e8f0";
const SLATE_50 = "#f8fafc";
const WHITE = "#ffffff";

const styles = StyleSheet.create({
  page: { fontFamily: "Inter", backgroundColor: WHITE, paddingTop: 48, paddingBottom: 48, paddingHorizontal: 48 },
  coverPage: { fontFamily: "Inter", backgroundColor: INDIGO, padding: 64, justifyContent: "space-between" },

  // Cover
  coverBadge: { fontSize: 9, color: WHITE, opacity: 0.7, textTransform: "uppercase", letterSpacing: 2, marginBottom: 24 },
  coverTitle: { fontSize: 32, fontWeight: 700, color: WHITE, lineHeight: 1.2, marginBottom: 16 },
  coverSubtitle: { fontSize: 13, color: WHITE, opacity: 0.8, lineHeight: 1.6, maxWidth: 400 },
  coverMeta: { marginTop: "auto", borderTopWidth: 1, borderTopColor: WHITE, borderTopStyle: "solid", paddingTop: 24, opacity: 0.7 },
  coverMetaText: { fontSize: 10, color: WHITE },

  // Section card
  sectionCard: { backgroundColor: SLATE_50, borderRadius: 8, padding: 20, marginBottom: 16, borderLeftWidth: 3, borderLeftColor: INDIGO, borderLeftStyle: "solid" },
  sectionHeader: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  sectionNumber: { width: 22, height: 22, borderRadius: 11, backgroundColor: INDIGO, justifyContent: "center", alignItems: "center", marginRight: 10 },
  sectionNumberText: { fontSize: 9, fontWeight: 700, color: WHITE },
  sectionTitle: { fontSize: 10, fontWeight: 700, color: INDIGO, textTransform: "uppercase", letterSpacing: 1.5, flex: 1 },

  // Body text
  paragraph: { fontSize: 10, color: SLATE_700, lineHeight: 1.7, marginBottom: 6 },
  bulletRow: { flexDirection: "row", marginBottom: 5 },
  bulletDot: { width: 12, fontSize: 10, color: INDIGO, marginTop: 1 },
  bulletText: { flex: 1, fontSize: 10, color: SLATE_700, lineHeight: 1.7 },
  numberedRow: { flexDirection: "row", marginBottom: 5 },
  numberedNum: { width: 18, fontSize: 10, fontWeight: 700, color: INDIGO },
  numberedText: { flex: 1, fontSize: 10, color: SLATE_700, lineHeight: 1.7 },

  // Color swatch row
  swatchRow: { flexDirection: "row", alignItems: "center", marginBottom: 6 },
  swatch: { width: 16, height: 16, borderRadius: 4, marginRight: 8, borderWidth: 0.5, borderColor: SLATE_200, borderStyle: "solid" },
  swatchLabel: { fontSize: 9, fontFamily: "Courier", color: SLATE_700 },

  // Page header / footer
  pageHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderBottomWidth: 0.5, borderBottomColor: SLATE_200, borderBottomStyle: "solid", paddingBottom: 10, marginBottom: 24 },
  pageHeaderTitle: { fontSize: 9, color: SLATE_500, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 },
  pageFooter: { position: "absolute", bottom: 24, left: 48, right: 48, flexDirection: "row", justifyContent: "space-between", borderTopWidth: 0.5, borderTopColor: SLATE_200, borderTopStyle: "solid", paddingTop: 8 },
  pageFooterText: { fontSize: 8, color: SLATE_500 },
});

interface Section { title: string; body: string }

/** Parse === SECTION delimiters from streamed AI text */
function parseSections(text: string): Section[] {
  const parts = text.split(/^===\s*/m).filter(Boolean);
  return parts.map((p) => {
    const nl = p.indexOf("\n");
    if (nl === -1) return { title: p.trim(), body: "" };
    return { title: p.slice(0, nl).trim(), body: p.slice(nl + 1).trim() };
  });
}

/** Extract hex codes from a line of text */
function extractHexCodes(text: string): string[] {
  return (text.match(/#[0-9A-Fa-f]{6}|#[0-9A-Fa-f]{3}/g) || []);
}

function RenderBody({ body }: { body: string }) {
  const lines = body.split("\n").filter(Boolean);
  return (
    <>
      {lines.map((line, i) => {
        if (/^[-•*]\s/.test(line)) {
          const content = line.replace(/^[-•*]\s/, "");
          const hexes = extractHexCodes(content);
          return (
            <View key={i} style={styles.bulletRow}>
              <Text style={styles.bulletDot}>•</Text>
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
        if (/^\d+\.\s/.test(line)) {
          const [num, ...rest] = line.split(/\.\s(.*)/, 2);
          return (
            <View key={i} style={styles.numberedRow}>
              <Text style={styles.numberedNum}>{num}.</Text>
              <Text style={styles.numberedText}>{rest.join("")}</Text>
            </View>
          );
        }
        const hexes = extractHexCodes(line);
        return (
          <View key={i}>
            <Text style={styles.paragraph}>{line.replace(/\*\*/g, "").replace(/#[0-9A-Fa-f]{3,6}/g, "").trim()}</Text>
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
    <View style={styles.sectionCard} wrap={false}>
      <View style={styles.sectionHeader}>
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
        <View>
          <Text style={styles.coverBadge}>Brand Discovery Output</Text>
          <Text style={styles.coverTitle}>Website Brand{"\n"}& Style Guide</Text>
          <Text style={styles.coverSubtitle}>
            AI-generated creative brief based on executive questionnaire responses.
            Use this document to align your design and development team before beginning the build.
          </Text>
        </View>
        <View style={styles.coverMeta}>
          {company ? <Text style={styles.coverMetaText}>{company}</Text> : null}
          {respondentName ? <Text style={styles.coverMetaText}>Prepared for {respondentName}</Text> : null}
          <Text style={styles.coverMetaText}>{generatedAt}</Text>
        </View>
      </Page>

      {/* Content Pages */}
      <Page size="A4" style={styles.page}>
        <View style={styles.pageHeader} fixed>
          <Text style={styles.pageHeaderTitle}>Website Brand & Style Guide</Text>
          {company ? <Text style={styles.pageHeaderTitle}>{company}</Text> : null}
        </View>
        {sections.map((s, i) => (
          <SectionCard key={i} section={s} index={i} />
        ))}
        <View style={styles.pageFooter} fixed>
          <Text style={styles.pageFooterText}>Confidential — Generated {generatedAt}</Text>
          <Text style={styles.pageFooterText} render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}
