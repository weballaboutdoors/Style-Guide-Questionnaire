import { renderToFile } from "@react-pdf/renderer";
import React from "react";
import { BriefPDF } from "../lib/BriefPDF.tsx";

const fakeCompletion = `=== EXECUTIVE SUMMARY
Your brand sits at the intersection of industrial credibility and forward-thinking technology. The target user is a facilities manager or procurement lead who needs to trust before they buy. Design north star: authoritative clarity — every pixel should say "we know our industry" without being cold or corporate. No fluff, no trends, no ambiguity.

=== BRAND PERSONALITY PROFILE
- Innovative within Industrial Norms (75% toward innovative): Use contemporary UI patterns and micro-interactions that feel fresh, but never sacrifice clarity for cleverness. Progressive disclosure over feature overload.
- Balanced Expertise (55% technical/expert): Demonstrate deep product knowledge through smart interactions that feel fresh, but present it in digestible chunks. Technical accuracy with human-friendly labels.
- Approachably Serious (55% toward approachable): Professional without being stiff. Use conversational copy in UI elements while maintaining authoritative product descriptions. No forced humor, but generous whitespace.
- Modern Corporate Confidence (60% toward modern, 55% toward corporate): Clean layouts with copy-in-UI elements while maintaining authoritative product descriptions. No forced humor, but generous whitespace either.

=== COLOR PALETTE
Primary: Innovative Violet – #4f46e5 – Use for primary CTAs, key navigation highlights, and brand moments. Differentiates from the sea of industrial blue/gray competitors while maintaining professionalism.
- Rationale: Signals forward-thinking without losing credibility.

Secondary: Professional Slate – #64748b – Apply to secondary UI elements, subheadings, and descriptive text.
- Rationale: Provides the industrial backbone that contractors and homeowners associate with reliability.

Tertiary: Deep Charcoal – #1e293b – Use for headings and primary body text.
- Rationale: Keeps the palette grounded and serious.

Accent: Warm Amber – #f59e0b – Reserve strictly for alerts, badges, and promotional callouts.
- Rationale: Creates urgency without overwhelming the clean palette.

Avoid: Bright green (#22c55e) — too consumer/retail, undermines B2B credibility.

=== TYPOGRAPHY SYSTEM
- Heading font: Inter Bold — geometric, neutral authority; the workhorse of modern B2B SaaS
- Body font: Inter Regular — consistent with headings, high legibility at small sizes
- Type scale: H1 40px, H2 28px, H3 20px, body 16px, caption 13px
- Readability: Given a mixed audience of field workers on mobile and office staff on desktop, maintain minimum 16px body with 1.6 line-height

=== DESIGN PRINCIPLES
1. Clarity Before Cleverness: Every UI decision must pass the "would a busy contractor understand this in 3 seconds" test.
2. Density Without Clutter: Show more information than competitors but through smart hierarchy, not table dumps.
3. Trust Through Detail: Spec sheets, certifications, and product details should be foregrounded, not buried.
4. Mobile as Primary: 60% of your users are on job sites with gloves. Touch targets minimum 44px, critical actions reachable with one thumb.
5. Speed is a Feature: Perceived performance matters as much as actual load time. Skeleton screens over spinners.`;

const doc = React.createElement(BriefPDF, {
  completion: fakeCompletion,
  respondentName: "John Smith",
  company: "Acme Industrial Co.",
  generatedAt: "June 15, 2026",
});

renderToFile(doc, "/tmp/real-brief-test.pdf")
  .then(() => { console.log("PDF written to /tmp/real-brief-test.pdf"); process.exit(0); })
  .catch((e) => { console.error("FAILED:", e.message); process.exit(1); });
