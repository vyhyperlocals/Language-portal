import { SubmitButton } from "./SubmitButton";
import { addQuizQuestion, deleteQuizQuestion } from "@/app/admin/actions";
import type { QuizQuestion } from "@/lib/types";

/** Admin editor for the quiz attached to one lesson. */
export function QuizEditor({ courseId, lessonId, questions }: { courseId: string; lessonId: string; questions: QuizQuestion[] }) {
  return (
    <div className="mt-5 border-t border-stone-200 pt-4">
      <h4 className="text-sm font-semibold uppercase tracking-wide text-stone-600">Quiz questions ({questions.length})</h4>
      <ol className="mt-2 space-y-2">
        {questions.map((q, n) => (
          <li key={q.id} className="rounded-lg bg-stone-50 p-3 text-sm ring-1 ring-stone-200">
            <p className="hindi font-medium text-stone-900">{n + 1}. {q.prompt}</p>
            <ul className="hindi mt-1 space-y-0.5 text-stone-700">
              {q.options.map((o, oi) => (
                <li key={oi} className={oi === q.correct_index ? "font-semibold text-green-800" : ""}>
                  {oi + 1}. {o} {oi === q.correct_index && "(correct)"}
                </li>
              ))}
            </ul>
            <form action={deleteQuizQuestion} className="mt-2">
              <input type="hidden" name="id" value={q.id} />
              <input type="hidden" name="course_id" value={courseId} />
              <SubmitButton className="btn-danger px-2 py-1 text-xs" pendingText="Deleting…">Delete question</SubmitButton>
            </form>
          </li>
        ))}
        {questions.length === 0 && <li className="text-sm text-stone-600">No questions yet.</li>}
      </ol>

      <form action={addQuizQuestion} className="mt-4 space-y-3 rounded-lg border border-dashed border-stone-300 p-4">
        <input type="hidden" name="lesson_id" value={lessonId} />
        <input type="hidden" name="course_id" value={courseId} />
        <p className="text-sm font-semibold text-stone-900">Add a question</p>
        <div>
          <label className="label">Question</label>
          <input name="prompt" required maxLength={1000} className="input hindi" />
        </div>
        <div>
          <label className="label">Answer options (one per line, 2 to 6)</label>
          <textarea name="options" rows={4} required className="input hindi" />
        </div>
        <div className="w-48">
          <label className="label">Correct option number</label>
          <input name="correct" type="number" min={1} max={6} defaultValue={1} required className="input" />
        </div>
        <div>
          <label className="label">Explanation (shown after the learner checks)</label>
          <textarea name="explanation" rows={2} maxLength={2000} className="input hindi" />
        </div>
        <div>
          <label className="label">Follow-up question for the tutor chat (optional)</label>
          <textarea name="follow_up" rows={2} maxLength={1000} className="input hindi" />
        </div>
        <SubmitButton pendingText="Adding…">Add question</SubmitButton>
      </form>
    </div>
  );
}
