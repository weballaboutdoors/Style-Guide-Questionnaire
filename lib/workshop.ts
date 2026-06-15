import { Section } from "./types";

/**
 * PART 2 - Competitive Analysis Workshop.
 * A structured pass over competitors + inspiration, scored on shared criteria.
 */
export const workshopSections: Section[] = [
  {
    id: "competitor_landscape",
    title: "Competitive Landscape",
    description: "Map the field before scoring anyone.",
    questions: [
      {
        id: "direct_competitors",
        label: "List your direct competitors (one per line)",
        type: "textarea",
        required: true,
      },
      {
        id: "aspirational_brands",
        label: "Brands outside your industry whose websites you admire",
        type: "textarea",
      },
      {
        id: "competitor_urls",
        label: "Top competitor websites to review together",
        type: "url",
        count: 4,
      },
    ],
  },
  {
    id: "competitor_scoring",
    title: "Competitor Scorecard",
    description:
      "Rate the competitive set as a whole on each dimension (0 = poor across the board, 100 = excellent).",
    questions: [
      { id: "score_navigation", label: "Navigation & findability", type: "slider", leftLabel: "Poor", rightLabel: "Excellent" },
      { id: "score_visual", label: "Visual design / first impression", type: "slider", leftLabel: "Poor", rightLabel: "Excellent" },
      { id: "score_product", label: "Product pages & detail", type: "slider", leftLabel: "Poor", rightLabel: "Excellent" },
      { id: "score_search", label: "Search experience", type: "slider", leftLabel: "Poor", rightLabel: "Excellent" },
      { id: "score_mobile", label: "Mobile experience", type: "slider", leftLabel: "Poor", rightLabel: "Excellent" },
      { id: "score_trust", label: "Trust & credibility", type: "slider", leftLabel: "Poor", rightLabel: "Excellent" },
    ],
  },
  {
    id: "gaps_opportunities",
    title: "Gaps & Opportunities",
    description: "Where can we clearly win?",
    questions: [
      { id: "table_stakes", label: "What does everyone do that we MUST match?", type: "textarea" },
      { id: "differentiators", label: "Where can we be clearly better / different?", type: "textarea" },
      { id: "copy_features", label: "Specific features worth copying", type: "textarea" },
      { id: "avoid_features", label: "Specific things competitors do that we should avoid", type: "textarea" },
    ],
  },
];
