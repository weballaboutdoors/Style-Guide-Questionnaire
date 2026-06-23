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
    description: "Pick the card that best represents your brand for each pair. There's no wrong answer, so go with your gut reaction.",
    includeConfidence: true,
    questions: [
      { id: "bp_traditional_modern",      label: "Traditional  vs  Modern",        type: "personality-pair", leftLabel: "Traditional",  rightLabel: "Modern" },
      { id: "bp_corporate_friendly",      label: "Corporate  vs  Friendly",        type: "personality-pair", leftLabel: "Corporate",    rightLabel: "Friendly" },
      { id: "bp_premium_affordable",      label: "Premium  vs  Affordable",        type: "personality-pair", leftLabel: "Premium",      rightLabel: "Affordable" },
      { id: "bp_technical_simple",        label: "Technical  vs  Simple",          type: "personality-pair", leftLabel: "Technical",    rightLabel: "Simple" },
      { id: "bp_conservative_innovative", label: "Conservative  vs  Innovative",   type: "personality-pair", leftLabel: "Conservative", rightLabel: "Innovative" },
      { id: "bp_serious_approachable",    label: "Serious  vs  Approachable",      type: "personality-pair", leftLabel: "Serious",      rightLabel: "Approachable" },
      { id: "bp_expert_teacher",          label: "Expert  vs  Teacher",            type: "personality-pair", leftLabel: "Expert",       rightLabel: "Teacher" },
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
        label: "Pick the brand position that fits.",
        type: "single",
        required: true,
        options: [
          { value: "catalog_scale",    label: "Everything Available, Instantly",   description: "Massive catalog, speed over style. Efficiency is the product." },
          { value: "pro_authority",    label: "Trusted by the Trades",             description: "Professionals rely on it. Credibility comes before aesthetics." },
          { value: "diy_accessible",   label: "Approachable for Anyone",           description: "Anyone can walk in, find what they need, and feel confident." },
          { value: "premium_simple",   label: "Premium Simplicity, Less Is More",  description: "Considered, refined, nothing wasted. The product speaks for itself." },
          { value: "pure_utility",     label: "Function First, No Frills",         description: "Pure utility. Built for results, not for looking good." },
          { value: "technical_depth",  label: "The Expert's Source",               description: "Deep technical authority. Product depth over browsability." },
        ],
      },
    ],
  },
  {
    id: "visual_style",
    title: "Visual Style & Imagery",
    description: "Click the styles that feel right for your brand. These drive every design decision.",
    includeConfidence: true,
    questions: [
      {
        id: "layout_density",
        label: "How dense should the layout feel?",
        type: "image-choice",
        options: [
          { value: "layout_airy",     label: "Spacious and Open",    description: "Lots of breathing room. Content has room to live." },
          { value: "layout_balanced", label: "Clean and Organized",  description: "Standard proportions. Everything where it should be." },
          { value: "layout_dense",    label: "Information-Rich",     description: "Packed and efficient. A lot to cover." },
        ],
      },
      {
        id: "design_styles",
        label: "Which of these website styles feel closest to your brand? (select all that apply)",
        type: "image-choice",
        multi: true,
        options: [
          { value: "minimal",    label: "Minimal",    description: "Clean, airy, lots of white space" },
          { value: "bold",       label: "Bold",       description: "High contrast, dark, commanding" },
          { value: "classic",    label: "Classic",    description: "Timeless, editorial, serif-forward" },
          { value: "techy",      label: "Techy",      description: "Dark mode, neon accents, precise" },
          { value: "warm",       label: "Warm",       description: "Inviting, orange tones, human" },
          { value: "industrial", label: "Industrial", description: "Rugged, utility-first, dense" },
        ],
      },
      {
        id: "type_scale",
        label: "How should text feel on the page?",
        type: "image-choice",
        options: [
          { value: "type_display",  label: "Bold Display Type",      description: "Large headlines dominate. Strong visual impact." },
          { value: "type_balanced", label: "Readable and Balanced",  description: "Clear hierarchy. Easy to scan and read." },
          { value: "type_compact",  label: "Dense and Efficient",    description: "A lot to say. Compact but organized." },
        ],
      },
      {
        id: "image_mood",
        label: "What photography mood fits your brand?",
        type: "image-choice",
        required: true,
        options: [
          { value: "mood_bright",    label: "Bright",     description: "Optimistic, high-energy, warm light." },
          { value: "mood_clean",     label: "Clean",      description: "Crisp, neutral, professional." },
          { value: "mood_rugged",    label: "Rugged",     description: "High contrast, industrial, unpolished on purpose." },
          { value: "mood_premium",   label: "Premium",    description: "Dark and refined. Luxury product feel." },
          { value: "mood_technical", label: "Technical",  description: "Cool tones, precise, data-forward." },
        ],
      },
      {
        id: "photo_style",
        label: "What type of photography should lead the site? (select all that apply)",
        type: "image-choice",
        multi: true,
        options: [
          { value: "photo_product",   label: "Product-Focused",      description: "The product is the hero." },
          { value: "photo_lifestyle", label: "In-Use and In-Action",  description: "Product or service in real-life context." },
          { value: "photo_industrial",label: "Job Site and Environment", description: "Real-world work environments." },
          { value: "photo_team",      label: "Team and People",       description: "The humans behind the brand." },
          { value: "photo_customer",  label: "Customer Stories",      description: "Real results, real people." },
        ],
      },
    ],
  },
  {
    id: "color",
    title: "Color Direction",
    description: "Pick a palette direction, then fine-tune with specific colors if you have them.",
    questions: [
      {
        id: "color_palette_direction",
        label: "Which palette direction appeals to you? (select all that apply)",
        type: "palette-choice",
        options: [
          { value: "navy_gold",     label: "Navy & Gold",       colors: ["#1e3a5f", "#2d5a8e", "#b8860b", "#f5f0e8"] },
          { value: "slate_white",   label: "Slate & White",     colors: ["#1e293b", "#334155", "#64748b", "#f8fafc"] },
          { value: "charcoal_violet",label: "Charcoal & Violet", colors: ["#0f172a", "#4f46e5", "#818cf8", "#e0e7ff"] },
          { value: "forest_cream",  label: "Forest & Cream",    colors: ["#14532d", "#166534", "#d4a843", "#fdfcf7"] },
          { value: "industrial_orange", label: "Industrial & Orange", colors: ["#1c1917", "#292524", "#ea580c", "#fed7aa"] },
          { value: "royal_silver",  label: "Royal Blue & Silver", colors: ["#1d4ed8", "#3b82f6", "#94a3b8", "#f1f5f9"] },
        ],
      },
      {
        id: "custom_palette",
        label: "Or build your own palette",
        help: "Hover the palette and tap the spacebar to generate new colors. Lock the ones you like, then keep generating until the whole set feels right.",
        type: "palette-generator",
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
    description: "Pick the typeface direction that best captures your brand voice.",
    includeConfidence: true,
    questions: [
      {
        id: "type_category",
        label: "Which typographic style fits your brand?",
        type: "font-choice",
        required: true,
        options: [
          { value: "modern_corporate", label: "Modern Corporate",   description: "Clean & geometric",  fontFamily: "Inter" },
          { value: "industrial",       label: "Industrial",         description: "Strong & utilitarian", fontFamily: "Barlow Condensed" },
          { value: "luxury",           label: "Luxury",             description: "Refined & editorial",  fontFamily: "Playfair Display" },
          { value: "technical",        label: "Technical",          description: "Precise & data-forward", fontFamily: "IBM Plex Sans" },
          { value: "traditional",      label: "Traditional",        description: "Trustworthy & classic",  fontFamily: "Merriweather" },
          { value: "friendly",         label: "Friendly",           description: "Rounded & approachable", fontFamily: "Nunito" },
        ],
      },
    ],
  },
  {
    id: "inspiration",
    title: "Inspiration & Avoidance",
    description: "You react to examples better than you describe preferences from scratch.",
    questions: [
      {
        id: "competitors",
        label: "Who are your top 3 competitors?",
        type: "textarea",
        placeholder: "List their names and any notes on their current site.",
      },
      {
        id: "competitor_avoid",
        label: "What do you want to look nothing like about them?",
        type: "textarea",
        placeholder: "e.g. Their site feels dated and cluttered. We want to feel modern and clean by comparison.",
      },
      {
        id: "sites_love",
        label: "3 websites you love the look of (any industry)",
        type: "textarea",
        placeholder: "List sites you love and what industry they are in.",
      },
      {
        id: "sites_love_why",
        label: "What do you love about them?",
        type: "textarea",
        placeholder: "e.g. Clean navigation, bold product photography, strong use of white space...",
      },
      {
        id: "wrong_brands",
        label: "What brands or styles should this site never resemble?",
        type: "textarea",
        placeholder: "e.g. Nothing that looks like a 2005 catalog site or a cheap template.",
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
