import { renderToFile, Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import React from "react";

const styles = StyleSheet.create({
  page: { paddingTop: 56, paddingBottom: 48, paddingHorizontal: 44, fontFamily: "Helvetica", fontSize: 10, backgroundColor: "#ffffff" },
  header: { position: "absolute", top: 16, left: 44, right: 44, fontSize: 8, color: "#64748b", borderBottomWidth: 0.5, borderBottomColor: "#e2e8f0", borderBottomStyle: "solid", paddingBottom: 6 },
  footer: { position: "absolute", bottom: 14, left: 44, right: 44, fontSize: 8, color: "#64748b", borderTopWidth: 0.5, borderTopColor: "#e2e8f0", borderTopStyle: "solid", paddingTop: 6, flexDirection: "row", justifyContent: "space-between" },
  section: { marginBottom: 12, padding: 14, backgroundColor: "#f8fafc", borderLeftWidth: 3, borderLeftColor: "#4f46e5", borderLeftStyle: "solid" },
  title: { fontFamily: "Helvetica-Bold", fontSize: 9, color: "#4f46e5", marginBottom: 8 },
  para: { fontSize: 10, color: "#334155", lineHeight: 1.6, marginBottom: 4 },
});

const fakeSection = (n) => React.createElement(View, { key: n, style: styles.section },
  React.createElement(Text, { style: styles.title }, `SECTION ${n} TITLE`),
  React.createElement(Text, { style: styles.para }, "This is a paragraph of body text that should wrap correctly within the section card. It contains enough words to wrap to multiple lines. Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua."),
  React.createElement(Text, { style: styles.para }, "• Bullet one with descriptive text about this design trait and what it means in practice for every decision."),
  React.createElement(Text, { style: styles.para }, "• Bullet two with more text that also wraps to multiple lines if it is long enough to do so gracefully."),
  React.createElement(Text, { style: styles.para }, "• Bullet three with even more text in this bullet item that should wrap gracefully without any visual artifacts."),
  React.createElement(Text, { style: styles.para }, "1. Numbered item one with supporting text that describes a specific design principle in concrete terms."),
  React.createElement(Text, { style: styles.para }, "2. Numbered item two with more supporting text."),
);

const doc = React.createElement(Document, null,
  React.createElement(Page, { size: "A4", style: styles.page },
    React.createElement(View, { style: styles.header, fixed: true },
      React.createElement(Text, null, "Website Brand & Style Guide"),
    ),
    ...[1,2,3,4,5,6,7,8,9,10].map(fakeSection),
    React.createElement(View, { style: styles.footer, fixed: true },
      React.createElement(Text, null, "Confidential"),
      React.createElement(Text, { render: ({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}` }),
    ),
  )
);

renderToFile(doc, "/tmp/test-pdf.pdf")
  .then(() => console.log("PDF written to /tmp/test-pdf.pdf"))
  .catch((e) => { console.error("FAILED:", e.message); process.exit(1); });
