import { describe, it, expect } from "vitest";
import { normalize, expandAbbreviations, gradeAnswer, gradeCalc } from "./grading";

describe("normalize", () => {
  it("lowercases and strips punctuation", () => {
    expect(normalize("  Epinephrine!  1 mg  ")).toBe("epinephrine 1 mg");
  });
  it("collapses repeated whitespace", () => {
    expect(normalize("a   b\t c")).toBe("a b c");
  });
});

describe("expandAbbreviations", () => {
  it("expands known abbreviations", () => {
    expect(expandAbbreviations("epi 1 mg")).toBe("epinephrine 1 milligram");
  });
  it("leaves unknown words unchanged", () => {
    expect(expandAbbreviations("hello world")).toBe("hello world");
  });
});

describe("gradeAnswer", () => {
  it("marks all matched when every keyword present", () => {
    const r = gradeAnswer("give epinephrine 1 mg every 3 to 5 minutes", [
      "epinephrine",
      "1 mg",
      "3 to 5 minutes",
    ]);
    expect(r.looksCorrect).toBe(true);
    expect(r.missing).toEqual([]);
    expect(r.matched).toHaveLength(3);
  });
  it("flags a missing keyword", () => {
    const r = gradeAnswer("epinephrine", ["epinephrine", "1 mg"]);
    expect(r.looksCorrect).toBe(false);
    expect(r.missing).toEqual(["1 mg"]);
  });
  it("recognizes abbreviations in the input", () => {
    const r = gradeAnswer("epi", ["epinephrine"]);
    expect(r.looksCorrect).toBe(true);
  });
  it("is case- and punctuation-insensitive", () => {
    const r = gradeAnswer("Epi!", ["epinephrine"]);
    expect(r.looksCorrect).toBe(true);
  });
});

describe("gradeCalc", () => {
  it("accepts a matching integer", () => {
    const r = gradeCalc("200", 200);
    expect(r.correct).toBe(true);
    expect(r.parsed).toBe(200);
  });
  it("accepts a number with a unit suffix", () => {
    expect(gradeCalc("200 gtts/min", 200).correct).toBe(true);
  });
  it("accepts a decimal", () => {
    expect(gradeCalc("0.5", 0.5).correct).toBe(true);
  });
  it("accepts a leading-dot decimal", () => {
    expect(gradeCalc(".5", 0.5).correct).toBe(true);
  });
  it("rejects a wrong number", () => {
    expect(gradeCalc("40", 200).correct).toBe(false);
  });
  it("returns null when no number is present", () => {
    const r = gradeCalc("abc", 200);
    expect(r.parsed).toBeNull();
    expect(r.correct).toBe(false);
  });
  it("respects a custom tolerance", () => {
    expect(gradeCalc("200.5", 200, 0.5).correct).toBe(true);
    expect(gradeCalc("201", 200, 0.5).correct).toBe(false);
  });
});
