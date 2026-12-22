export type Category =
  | "critical-illness"
  | "resuscitation"
  | "assessment"
  | "bleeding-trauma"
  | "drugs-fluids"
  | "medical"
  | "ecg"
  | "anatomy";

export type Level = "mc" | "fill" | "open";

/** Manual study-mode override: "auto" defers to the SRS box, the rest force a form. */
export type StudyMode = "auto" | Level;

export type QuestionKind = "fact" | "scenario" | "calc" | "image";

export type RhythmId =
  | "sinus"
  | "sinus-brady"
  | "sinus-tach"
  | "svt"
  | "afib"
  | "aflutter"
  | "vt"
  | "vf"
  | "asystole"
  | "pea"
  | "avb1"
  | "avb2"
  | "avb3";

export interface CalcSpec {
  /** The numeric answer the learner must type. */
  answer: number;
  /** Unit label shown next to the answer, e.g. "ml", "gtts/min". */
  unit?: string;
  /** Absolute tolerance; defaults to 0.01 (exact to two decimals). */
  tolerance?: number;
}

export interface Question {
  id: string;
  kind: QuestionKind;
  category: Category;
  topic: string;
  prompt: string;
  /** Canonical answer shown on reveal. */
  answer: string;
  /** Acceptable fill-in answers for fact/scenario (substring matched). */
  keywords: string[];
  /** MCQ choices; the correct answer is choices[0] (shuffled at render). */
  choices?: string[];
  hint?: string;
  /** Substring of prompt replaced with a blank in fill mode. */
  blank?: string;
  /** Chinese gloss rendered under the prompt (bilingual study). */
  zh?: string;
  /** ECG strip to render for fact/scenario/image questions. */
  ecg?: RhythmId;
  /** Static diagram image for image questions (anatomy). */
  image?: { src: string; alt?: string };
  /** Numeric grading spec for calc questions. */
  calc?: CalcSpec;
  source: "bundled" | "user";
}

export interface SrsState {
  questionId: string;
  box: number;
  dueAt: number;
  lastReviewed: number | null;
  streak: number;
}

export interface StatsRecord {
  id: string;
  correct: number;
  incorrect: number;
}

export interface Settings {
  id: string;
  levels: Level[];
  cardsPerSession: number;
}

export const CATEGORY_LABELS: Record<Category, string> = {
  "critical-illness": "Critical Illnesses",
  resuscitation: "Resuscitation",
  assessment: "Assessment & Triage",
  "bleeding-trauma": "Bleeding, Trauma & Burns",
  "drugs-fluids": "Drugs & Fluids",
  medical: "Medical Emergencies",
  ecg: "ECG & Conduction",
  anatomy: "Anatomy & Pulse Points",
};
