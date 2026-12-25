import { useEffect, useRef, useState } from "react";
import type { Level, Question, StudyMode } from "../types";
import { db } from "../db/db";
import { initialSrsState, isDue, levelForBox, review } from "../engine/srs";
import { QuestionCard } from "./QuestionCard";
import { shuffledIndices } from "../utils/shuffle";

interface QueueItem {
  question: Question;
  box: number;
}

const MODES: { id: StudyMode; label: string }[] = [
  { id: "auto", label: "Auto" },
  { id: "mc", label: "MC" },
  { id: "fill", label: "Fill-in" },
  { id: "open", label: "Long" },
];

export function StudySession({
  questions,
  testMode = false,
  onDone,
}: {
  questions: Question[];
  testMode?: boolean;
  onDone: (result: { correct: number; incorrect: number }) => void;
}) {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [index, setIndex] = useState(0);
  const [counts, setCounts] = useState({ correct: 0, incorrect: 0 });
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<StudyMode>("auto");
  const requeued = useRef(new Set<string>());

  useEffect(() => {
    async function build() {
      const rows = await Promise.all(
        questions.map(async (q) => {
          const s = (await db.srs.get(q.id)) ?? initialSrsState(q.id);
          return { q, s };
        })
      );
      let sample;
      if (testMode) {
        const idx = shuffledIndices(rows.length);
        sample = idx.map((i) => rows[i]);
      } else {
        const dueNow = rows.filter(({ s }) => isDue(s));
        const pool = dueNow.length > 0 ? dueNow : rows;
        const idx = shuffledIndices(pool.length);
        sample = idx.map((i) => pool[i]);
      }
      setQueue(sample.map(({ q, s }) => ({ question: q, box: s.box })));
      setIndex(0);
      setCounts({ correct: 0, incorrect: 0 });
      setLoading(false);
    }
    build();
  }, [questions, testMode]);

  async function bumpStat(id: string, correct: boolean) {
    const s = (await db.stats.get(id)) ?? { id, correct: 0, incorrect: 0 };
    await db.stats.put({
      id,
      correct: s.correct + (correct ? 1 : 0),
      incorrect: s.incorrect + (correct ? 0 : 1),
    });
  }

  if (loading) return <div className="empty">Loading…</div>;
  if (queue.length === 0) return <div className="empty">No questions to study yet.</div>;

  const current = queue[index];
  if (!current) {
    return (
      <div className="session-done">
        <h2>Session complete</h2>
        <p>Correct: {counts.correct} · Missed: {counts.incorrect}</p>
        <button className="btn btn-primary" onClick={() => onDone(counts)}>Back to study</button>
      </div>
    );
  }

  const level: Level = mode === "auto" ? levelForBox(current.box) : mode;

  async function handleAnswered(knew: boolean) {
    const prev = (await db.srs.get(current.question.id)) ?? initialSrsState(current.question.id);
    await db.srs.put(review(prev, knew));
    await bumpStat("global", knew);
    await bumpStat(`cat:${current.question.category}`, knew);
    setCounts((c) => ({
      correct: c.correct + (knew ? 1 : 0),
      incorrect: c.incorrect + (knew ? 0 : 1),
    }));
    if (!knew && !requeued.current.has(current.question.id)) {
      requeued.current.add(current.question.id);
      setQueue((q) => [...q, { question: current.question, box: 0 }]);
    }
    setIndex((i) => i + 1);
  }

  return (
    <div className="study">
      <div className="mode-switch">
        {MODES.map((m) => (
          <button
            key={m.id}
            className={`chip ${mode === m.id ? "active" : ""}`}
            onClick={() => setMode(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>
      <div className="progress">Card {index + 1} / {queue.length}</div>
      <QuestionCard
        key={`${index}:${mode}`}
        question={current.question}
        level={level}
        onAnswered={handleAnswered}
      />
    </div>
  );
}
