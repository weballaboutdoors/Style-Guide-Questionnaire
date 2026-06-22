export type QuestionType =
  | "text"
  | "textarea"
  | "single"
  | "multi"
  | "slider"
  | "rank"
  | "color"
  | "url"
  | "image-choice"      // Visual card grid with CSS-rendered style mockups
  | "palette-choice"   // Curated color palette selector
  | "font-choice"      // Live Google Fonts preview cards
  | "personality-pair" // Two visual cards — user picks the one that fits
  | "palette-generator"; // Coolors-style generator: spacebar to reroll, lock favorites

export interface Option {
  value: string;
  label: string;
  description?: string;
  /** palette-choice: array of hex strings rendered as swatches */
  colors?: string[];
  /** font-choice: Google Font family name, loaded on demand */
  fontFamily?: string;
}

export interface Question {
  id: string;
  label: string;
  help?: string;
  type: QuestionType;
  required?: boolean;
  /** for single / multi / rank / image-choice */
  options?: Option[];
  /** for image-choice: allow selecting multiple options */
  multi?: boolean;
  /** for slider: bipolar labels */
  leftLabel?: string;
  rightLabel?: string;
  /** for text / textarea / url placeholder */
  placeholder?: string;
  /** for url: how many entries */
  count?: number;
}

export interface Section {
  id: string;
  title: string;
  description?: string;
  /** short tag shown in the prompts/source, e.g. "Business Goals" */
  questions: Question[];
  /** append a per-section "Decision Confidence" control */
  includeConfidence?: boolean;
}

export interface PartMeta {
  id: "questionnaire" | "brief";
  title: string;
  subtitle: string;
}

/** A flat answers map: questionId -> value */
export type Answers = Record<string, string | string[] | number | Record<string, string>>;

export interface SubmissionPayload {
  part: PartMeta["id"];
  submissionId: string;
  respondentName?: string;
  respondentRole?: string;
  company?: string;
  timestamp: string;
  answers: Answers;
}
