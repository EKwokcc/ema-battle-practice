import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { QuestionCard } from "./QuestionCard";
import type { Question } from "../types";

const q: Question = {
  id: "q1",
  kind: "fact",
  category: "medical",
  topic: "Shock",
  prompt: "Which shock is from blood loss?",
  answer: "Hypovolemic",
  keywords: ["hypovolemic"],
  choices: ["Hypovolemic", "Cardiogenic", "Septic", "Neurogenic"],
  hint: "Low volume",
  source: "bundled",
};

describe("QuestionCard", () => {
  it("renders MC choices", () => {
    render(<QuestionCard question={q} level="mc" onAnswered={() => {}} />);
    expect(screen.getByText("Hypovolemic")).toBeInTheDocument();
  });
  it("reveals answer and self-judgment after typing an open answer", () => {
    const onAnswered = vi.fn();
    render(<QuestionCard question={q} level="open" onAnswered={onAnswered} />);
    fireEvent.change(screen.getByPlaceholderText("Write your answer…"), {
      target: { value: "hypovolemic" },
    });
    fireEvent.click(screen.getByText("Check answer"));
    expect(screen.getByText(/Answer:/)).toBeInTheDocument();
    fireEvent.click(screen.getByText("I knew it"));
    expect(onAnswered).toHaveBeenCalledWith(true);
  });
  it("grades a calculation question numerically", () => {
    const calcQ: Question = {
      id: "c1",
      kind: "calc",
      category: "drugs-fluids",
      topic: "Dosage",
      prompt: "Draw 10 mg from a 15 mg/3 ml ampoule",
      answer: "2 ml",
      keywords: [],
      calc: { answer: 2, unit: "ml" },
      hint: "(10 / 15) * 3",
      source: "bundled",
    };
    render(<QuestionCard question={calcQ} level="open" onAnswered={() => {}} />);
    fireEvent.change(screen.getByPlaceholderText("Enter a number"), {
      target: { value: "2" },
    });
    fireEvent.click(screen.getByText("Check answer"));
    expect(screen.getByText(/Correct/)).toBeInTheDocument();
  });
});
