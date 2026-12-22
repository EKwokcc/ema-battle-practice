import type { Question } from "../types";
import { criticalIllnessQuestions } from "./questions/critical-illness";
import { resuscitationQuestions } from "./questions/resuscitation";
import { assessmentQuestions } from "./questions/assessment";
import { bleedingTraumaQuestions } from "./questions/bleeding-trauma";
import { drugsFluidsQuestions } from "./questions/drugs-fluids";
import { medicalQuestions } from "./questions/medical";
import { ecgQuestions } from "./questions/ecg";
import { anatomyQuestions } from "./questions/anatomy";

export const bankQuestions: Question[] = [
  ...criticalIllnessQuestions,
  ...resuscitationQuestions,
  ...assessmentQuestions,
  ...bleedingTraumaQuestions,
  ...drugsFluidsQuestions,
  ...medicalQuestions,
  ...ecgQuestions,
  ...anatomyQuestions,
];
