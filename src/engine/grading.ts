export interface GradeResult {
  matched: string[];
  missing: string[];
  looksCorrect: boolean;
}

export interface CalcGrade {
  parsed: number | null;
  correct: boolean;
}

const ABBREVIATIONS: Record<string, string> = {
  epi: "epinephrine",
  defib: "defibrillation",
  cpr: "cardiopulmonary resuscitation",
  aed: "automated external defibrillator",
  nsr: "normal sinus rhythm",
  svt: "supraventricular tachycardia",
  vf: "ventricular fibrillation",
  vt: "ventricular tachycardia",
  pea: "pulseless electrical activity",
  afib: "atrial fibrillation",
  "a-fib": "atrial fibrillation",
  iv: "intravenous",
  io: "intraosseous",
  im: "intramuscular",
  sl: "sublingual",
  sc: "subcutaneous",
  po: "oral",
  in: "intranasal",
  inh: "inhalation",
  rosc: "return of spontaneous circulation",
  ecg: "electrocardiogram",
  ekg: "electrocardiogram",
  mg: "milligram",
  ml: "millilitre",
  gtt: "drops",
  gtts: "drops",
  bls: "basic life support",
  acls: "advanced cardiac life support",
  ttm: "targeted temperature management",
  etco2: "end tidal co2",
  bp: "blood pressure",
  hr: "heart rate",
  rr: "respiratory rate",
  av: "atrioventricular",
  sa: "sinoatrial",
  bvm: "bag valve mask",
  agp: "aerosol generating procedure",
  accm: "automatic chest compression machine",
  acm: "automatic chest compression machine",
  gcs: "glasgow coma scale",
  hat: "haemostatic arterial tourniquet",
  hd: "haemostatic dressing",
  fbao: "foreign body airway obstruction",
  loc: "level of consciousness",
  moi: "mechanism of injury",
  sjs: "systolic blood pressure",
  cva: "cerebrovascular accident",
  tia: "transient ischemic attack",
  ns: "normal saline",
  d10w: "d10w",
  d5w: "d5w",
  j: "joules",
};

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function expandAbbreviations(text: string): string {
  return text
    .split(/\s+/)
    .map((w) => ABBREVIATIONS[w] ?? w)
    .join(" ");
}

export function gradeAnswer(rawInput: string, keywords: string[]): GradeResult {
  const input = expandAbbreviations(normalize(rawInput));
  const matched: string[] = [];
  const missing: string[] = [];
  for (const kw of keywords) {
    const target = expandAbbreviations(normalize(kw));
    if (input.includes(target)) matched.push(kw);
    else missing.push(kw);
  }
  return { matched, missing, looksCorrect: missing.length === 0 };
}

/** Grades a numeric (calculation) answer, accepting the first number typed. */
export function gradeCalc(rawInput: string, answer: number, tolerance = 0.01): CalcGrade {
  const m = rawInput.match(/-?(?:\d+\.?\d*|\.\d+)/);
  const parsed = m ? Number(m[0]) : null;
  const correct = parsed !== null && Math.abs(parsed - answer) <= tolerance;
  return { parsed, correct };
}
