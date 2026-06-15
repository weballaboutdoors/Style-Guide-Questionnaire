import { Section } from "./types";

/**
 * PART 1 — Executive Website Brand & Style Discovery Questionnaire.
 * Focused on NEW website design direction — brand personality, visual style,
 * color, typography, and creative vision. Not a redesign audit.
 */
export const questionnaireSections: Section[] = [
  {
    id: "business_goals",
    title: "Business Goals",
    description: "Let's anchor on what this website needs to accomplish.",
    includeConfidence: false,
    questions: [
      {
        id: "primary_purpose",
        label: "What is the primary purpose of the website?",
        type: "single",
        required: true,
        options: [
          { value: "online_sales", label: "Online sales" },
          { value: "lead_gen", label: "Lead generation" },
          { value: "brand_awareness", label: "Brand awareness" },
          { value: "customer_support", label: "Customer support" },
          { value: "education", label: "Education / resources" },
          { value: "recruitment", label: "Recruitment" },
        ],
      },
      {
        id: "success_looks_like",
        label: "In one sentence, what does a successful website look like for your business?",
        type: "textarea",
        placeholder: "e.g. Contractors find exactly what they need in under 30 seconds and place an order.",
      },
    ],
  },
  {
    id: "target_audience",
    title: "Who Are We Designing For?",
    description: "Understanding the audience shapes every design decision.",
    includeConfidence: false,
    questions: [
      {
        id: "customer_types",
        label: "Who is our primary audience? (select all that apply)",
        type: "multi",
        required: true,
        options: [
          { value: "contractors", label: "Contractors / trade pros" },
          { value: "homeowners", label: "Homeowners / DIY" },
          { value: "businesses", label: "Businesses / B2B" },
          { value: "distributors", label: "Distributors / resellers" },
          { value: "architects", label: "Architects / designers" },
          { value: "government", label: "Government / institutional" },
        ],
      },
      {
        id: "customer_feeling",
        label: "What should a first-time visitor feel within the first 5 seconds?",
        type: "textarea",
        placeholder: "e.g. They should feel like they've found the expert they were looking for.",
      },
    ],
  },
  {
    id: "brand_personality",
    title: "Brand Personality",
    description: "Slide toward where your brand truly falls. These drive color, imagery, and typography choices.",
    includeConfidence: true,
    questions: [
      { id: "bp_traditional_modern",    label: "Traditional vs Modern",        type: "slider", leftLabel: "Traditional",  rightLabel: "Modern" },
      { id: "bp_corporate_friendly",    label: "Corporate vs Friendly",        type: "slider", leftLabel: "Corporate",    rightLabel: "Friendly" },
      { id: "bp_premium_affordable",    label: "Premium vs Affordable",        type: "slider", leftLabel: "Premium",      rightLabel: "Affordable" },
      { id: "bp_technical_simple",      label: "Technical vs Simple",          type: "slider", leftLabel: "Technical",    rightLabel: "Simple" },
      { id: "bp_conservative_innovative", label: "Conservative vs Innovative", type: "slider", leftLabel: "Conservative", rightLabel: "Innovative" },
      { id: "bp_serious_approachable",  label: "Serious vs Approachable",      type: "slider", leftLabel: "Serious",      rightLabel: "Approachable" },
      { id: "bp_expert_teacher",        label: "Expert vs Teacher",            type: "slider", leftLabel: "Expert",       rightLabel: "Teacher" },
    ],
  },
  {
    id: "industry_positioning",
    title: "Industry Positioning",
    description: "Which of these should the site feel most like? This one answer often says more than 20 color questions.",
    includeConfidence: false,
    questions: [
      {
        id: "positioning",
        label: "Pick the closest reference for the feel you want.",
        type: "single",
        required: true,
        options: [
          { value: "amazon",        label: "Amazon",       description: "Huge selection, everything available" },
          { value: "grainger",      label: "Grainger",     description: "Industrial expertise, trusted by pros" },
          { value: "home_depot",    label: "Home Depot",   description: "DIY friendly, accessible to everyone" },
          { value: "apple",         label: "Apple",        description: "Premium, minimal, and simple" },
          { value: "mcmaster",      label: "McMaster-Carr",description: "Function over beauty, pure utility" },
          { value: "manufacturer",  label: "Manufacturer", description: "Technical authority, product depth" },
        ],
      },
    ],
  },
  {
    id: "visual_style",
    title: "Visual Style & Imagery",
    description: "How the site looks and feels visually.",
    includeConfidence: true,
    questions: [
      {
        id: "layout_density",
        label: "Layout feel",
        type: "slider",
        leftLabel: "Clean / minimal",
        rightLabel: "Rich / information-dense",
      },
      {
        id: "design_styles",
        label: "Which design personalities appeal to you? (select all that apply)",
        type: "multi",
        options: [
          { value: "minimal",    label: "Minimal / lots of white space" },
          { value: "bold",       label: "Bold / high-contrast" },
          { value: "classic",    label: "Classic / timeless" },
          { value: "techy",      label: "Modern / techy" },
          { value: "warm",       label: "Warm / human" },
          { value: "industrial", label: "Industrial / utilitarian" },
        ],
      },
      {
        id: "image_mood",
        label: "Photography / imagery mood",
        type: "single",
        required: true,
        options: [
          { value: "bright",    label: "Bright and optimistic" },
          { value: "clean",     label: "Clean and professional" },
          { value: "rugged",    label: "Rugged and industrial" },
          { value: "premium",   label: "Premium and elegant" },
          { value: "technical", label: "Technical and precise" },
        ],
      },
      {
        id: "photo_style",
        label: "Photography focus (select all that apply)",
        type: "multi",
        options: [
          { value: "product",   label: "Product-focused" },
          { value: "lifestyle", label: "Lifestyle / in use" },
          { value: "industrial",label: "Industrial / job site" },
          { value: "team",      label: "Team / people" },
          { value: "customer",  label: "Customer stories" },
        ],
      },
      {
        id: "readability",
        label: "How important is large, easy-to-read text?",
        type: "slider",
        leftLabel: "Compact is fine",
        rightLabel: "Large and very readable",
      },
    ],
  },
  {
    id: "color",
    title: "Color Direction",
    description: "What colors feel right for the brand?",
    questions: [
      {
        id: "primary_colors",
        label: "Preferred primary color(s)",
        type: "color",
      },
      {
        id: "accent_colors",
        label: "Accent / secondary color(s)",
        type: "color",
      },
      {
        id: "colors_to_avoid",
        label: "Any colors to avoid and why?",
        type: "textarea",
        placeholder: "e.g. No red - it's used by a major competitor.",
      },
    ],
  },
  {
    id: "typography",
    title: "Typography",
    description: "How the brand feels in text.",
    includeConfidence: true,
    questions: [
      {
        id: "type_category",
        label: "Which typographic personality fits best?",
        type: "single",
        required: true,
        options: [
          { value: "modern_corporate", label: "Modern Corporate",   description: "Clean, geometric sans-serifs" },
          { value: "industrial",       label: "Industrial",         description: "Strong, utilitarian, no-nonsense" },
          { value: "luxury",           label: "Luxury",             description: "Refined, editorial, elegant" },
          { value: "technical",        label: "Technical",          description: "Precise, data-forward, mono-friendly" },
          { value: "traditional",      label: "Traditional",        description: "Serif-based, established, trustworthy" },
          { value: "friendly",         label: "Friendly",           description: "Rounded, approachable, conversational" },
        ],
      },
      {
        id: "serif_sans",
        label: "Serif vs Sans-serif",
        type: "slider",
        leftLabel: "Serif (classic)",
        rightLabel: "Sans-serif (modern)",
      },
    ],
  },
  {
    id: "inspiration",
    title: "Inspiration & Avoidance",
    description: "You react to examples better than you describe preferences from scratch.",
    questions: [
      {
        id: "sites_love",
        label: "3 websites you love (any industry)",
        type: "url",
        count: 3,
      },
      {
        id: "sites_love_why",
        label: "What do you love about them?",
        type: "textarea",
        placeholder: "e.g. Clean navigation, bold product photography, strong use of white space...",
      },
      {
        id: "sites_dislike",
        label: "3 websites that feel wrong for what you want",
        type: "url",
        count: 3,
      },
      {
        id: "wrong_brands",
        label: "What feels off about them - or what brands/styles should we never resemble?",
        type: "textarea",
      },
    ],
  },
  {
    id: "tone_voice",
    title: "Tone & Voice",
    description: "How should the copy sound?",
    questions: [
      {
        id: "tone",
        label: "Pick the tones that fit (select all that apply)",
        type: "multi",
        options: [
          { value: "educational",   label: "Educational" },
          { value: "authoritative", label: "Authoritative" },
          { value: "friendly",      label: "Friendly" },
          { value: "consultative",  label: "Consultative" },
          { value: "direct",        label: "Direct / no-nonsense" },
          { value: "sales",         label: "Sales-driven" },
        ],
      },
      {
        id: "three_words",
        label: "What 3 words should a visitor use to describe this brand after seeing the site?",
        type: "text",
        required: true,
        placeholder: "e.g. dependable, knowledgeable, approachable",
      },
    ],
  },
  {
    id: "executive_vision",
    title: "Executive Vision",
    description: "The big picture in your own words.",
    includeConfidence: false,
    questions: [
      {
        id: "dream_site",
        label: "If this site turns out exactly right, how would you describe it to someone who hasn't seen it yet?",
        type: "textarea",
      },
      {
        id: "must_not_become",
        label: "What is the one thing this site must never look or feel like?",
        type: "textarea",
      },
    ],
  },
];
