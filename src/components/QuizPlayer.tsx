"use client";

import { useState } from "react";
import type { QuizQuestion } from "@/lib/types";

/**
 * Self-check quiz: pick an answer, check it, read the explanation, then take the follow-up question to your tutor.
 * Nothing is graded or stored: it is for learning, so answers are shown immediately.
 */
export function QuizPlayer({ questions, askBase }: { questions: QuizQuestion[]; askBase: string }) {
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const total = questions.length;
  const answered = questions.filter((q) => checked[q.id]).length;
  const correct = questions.filter((q) => checked[q.id] && picked[q.id] === q.correct_index).length;

  function reset() {
    setPicked({});
    setChecked({});
  }

  return (
    <section aria-labelledby="quiz-heading" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id="quiz-heading" className="font-display text-2xl font-bold text-navy-900">Check yourself</h2>
          <p className="text-sm text-stone-600">
            {total} question{total === 1 ? "" : "s"}. Each answer comes with an explanation, and some with a follow-up for your tutor.
          </p>
        </div>
        {answered > 0 && (
          <p className="text-sm font-semibold text-stone-700" aria-live="polite">
            {correct} of {answered} correct so far
          </p>
        )}
      </div>

      <ol className="space-y-4">
        {questions.map((q, n) => {
          const isChecked = Boolean(checked[q.id]);
          const choice = picked[q.id];
          const isRight = isChecked && choice === q.correct_index;
          return (
            <li key={q.id} className="card">
              <fieldset>
                <legend className="hindi text-lg font-semibold leading-8 text-stone-900">
                  <span className="mr-2 text-orange-700">{n + 1}.</span>
                  {q.prompt}
                </legend>
                <div className="mt-3 space-y-2">
                  {q.options.map((opt, oi) => {
                    const selected = choice === oi;
                    const showRight = isChecked && oi === q.correct_index;
                    const showWrong = isChecked && selected && oi !== q.correct_index;
                    return (
                      <label
                        key={oi}
                        className={`hindi flex cursor-pointer items-start gap-3 rounded-lg border px-4 py-2.5 text-base transition ${
                          showRight
                            ? "border-green-600 bg-green-50 text-green-900"
                            : showWrong
                              ? "border-red-400 bg-red-50 text-red-900"
                              : selected
                                ? "border-orange-500 bg-orange-50"
                                : "border-stone-200 bg-white hover:bg-stone-50"
                        } ${isChecked ? "cursor-default" : ""}`}
                      >
                        <input
                          type="radio"
                          name={`q-${q.id}`}
                          checked={selected}
                          disabled={isChecked}
                          onChange={() => setPicked((p) => ({ ...p, [q.id]: oi }))}
                          className="mt-1.5 h-4 w-4 accent-orange-700"
                        />
                        <span className="flex-1">{opt}</span>
                        {showRight && <span className="text-sm font-semibold">Correct</span>}
                        {showWrong && <span className="text-sm font-semibold">Your answer</span>}
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              {!isChecked ? (
                <button
                  type="button"
                  className="btn-primary mt-4"
                  disabled={choice === undefined}
                  onClick={() => setChecked((c) => ({ ...c, [q.id]: true }))}
                >
                  Check answer
                </button>
              ) : (
                <div className="mt-4 space-y-3" aria-live="polite">
                  <p className={`text-sm font-semibold ${isRight ? "text-green-800" : "text-red-800"}`}>
                    {isRight ? "Well done, that is correct." : "Not quite. The correct answer is highlighted."}
                  </p>
                  {q.explanation && (
                    <p className="hindi rounded-lg bg-stone-50 p-4 text-base leading-7 text-stone-800 ring-1 ring-stone-200">
                      <span className="font-semibold text-navy-900">Why: </span>
                      {q.explanation}
                    </p>
                  )}
                  {q.follow_up && (
                    <div className="rounded-lg bg-orange-50 p-4 ring-1 ring-orange-200">
                      <p className="text-xs font-semibold uppercase tracking-wide text-orange-800">Follow-up question</p>
                      <p className="hindi mt-1 text-base leading-7 text-stone-900">{q.follow_up}</p>
                      <a
                        href={`${askBase}?ask=${encodeURIComponent(q.follow_up)}#support`}
                        className="btn-gold mt-3 px-3 py-1.5"
                      >
                        Answer it in the chat with my tutor
                      </a>
                    </div>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {answered === total && total > 0 && (
        <div className="card flex flex-wrap items-center justify-between gap-3 border-orange-300 bg-orange-50">
          <p className="font-display text-lg font-bold text-navy-900" aria-live="polite">
            You answered {correct} of {total} correctly.
          </p>
          <button type="button" className="btn-secondary" onClick={reset}>
            Try again
          </button>
        </div>
      )}
    </section>
  );
}
