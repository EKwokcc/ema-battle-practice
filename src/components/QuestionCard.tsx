import { useState } from "react";
import type { Level, Question } from "../types";
import { CATEGORY_LABELS } from "../types";
import { gradeAnswer, gradeCalc, type GradeResult, type CalcGrade } from "../engine/grading";
import { EcgStrip } from "../ecg/EcgStrip";
import { AnswerReveal } from "./AnswerReveal";
import { shuffledIndices } from "../utils/shuffle";

const KIND_LABELS: Partial<Record<Question["kind"], string>> = {
  scenario: "Scenario",
  calc: "Calculation",
  image: "Visual",
};

function fillPrompt(q: Question): string {
  if (!q.blank) return q.prompt;
  const idx = q.prompt.toLowerCase().indexOf(q.blank.toLowerCase());
  if (idx === -1) return q.prompt;
  return q.prompt.slice(0, idx) + "______" + q.prompt.slice(idx + q.blank.length);
}

export function QuestionCard({ question, level, onAnswered }: {
  question: Question;
  level: Level;
  onAnswered: (knew: boolean) => void;
}) {
  const [text, setText] = useState("");
  const [grade, setGrade] = useState<GradeResult | null>(null);
  const [calcGrade, setCalcGrade] = useState<CalcGrade | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [order] = useState<number[]>(() =>
    question.choices ? shuffledIndices(question.choices.length) : []
  );

  const isCalc = question.kind === "calc";
  const showMc = !isCalc && (question.kind === "image" || level === "mc") && !!question.choices;
  const prompt = !isCalc && level === "fill" ? fillPrompt(question) : question.prompt;

  function choose(i: number) {
    setSelected(i);
    setRevealed(true);
  }

  function submitText() {
    setGrade(gradeAnswer(text, question.keywords));
    setRevealed(true);
  }

  function submitCalc() {
    if (!question.calc) return;
    setCalcGrade(gradeCalc(text, question.calc.answer, question.calc.tolerance));
    setRevealed(true);
  }

  const kindLabel = KIND_LABELS[question.kind];

  return (
    <div className="card">
      <div className="card-meta">
        <span className="tag">{CATEGORY_LABELS[question.category]}</span>
        <span className="meta-right">
          {kindLabel && <span className="kind-tag">{kindLabel}</span>}
          <span className="level-tag">{level.toUpperCase()}</span>
        </span>
      </div>
      {question.ecg && <EcgStrip rhythm={question.ecg} />}
      {question.image && (
        <img className="diagram" src={question.image.src} alt={question.image.alt ?? "Diagram"} />
      )}
      <p className="prompt">{prompt}</p>
      {question.zh && <p className="zh">{question.zh}</p>}

      {isCalc ? (
        <div className="open-input">
          {question.hint && <div className="hint">Hint: {question.hint}</div>}
          <input
            inputMode="decimal"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter a number"
          />
          {!revealed && (
            <button className="btn btn-primary" onClick={submitCalc} disabled={!text.trim()}>
              Check answer
            </button>
          )}
        </div>
      ) : showMc ? (
        <div className="choices">
          {order.map((origIndex) => {
            const c = question.choices![origIndex];
            const isCorrect = origIndex === 0;
            const isPicked = selected === origIndex;
            let cls = "choice";
            if (revealed) {
              if (isCorrect) cls += " correct";
              else if (isPicked) cls += " wrong";
            }
            return (
              <button key={origIndex} className={cls} onClick={() => choose(origIndex)} disabled={revealed}>
                {c}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="open-input">
          {level === "fill" && question.hint && (
            <div className="hint">Hint: {question.hint}</div>
          )}
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={level === "open" ? "Write your answer…" : "Type your answer"}
            rows={level === "open" ? 8 : 3}
          />
          {!revealed && (
            <button className="btn btn-primary" onClick={submitText} disabled={!text.trim()}>
              Check answer
            </button>
          )}
        </div>
      )}

      {revealed && (
        <AnswerReveal
          answer={question.answer}
          grade={isCalc ? null : grade}
          calcGrade={isCalc ? calcGrade : null}
          onJudgment={onAnswered}
        />
      )}
    </div>
  );
}
