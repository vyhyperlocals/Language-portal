import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Flash } from "@/components/Flash";
import { SubmitButton } from "@/components/SubmitButton";
import { LessonFields } from "@/components/LessonForm";
import { QuizEditor } from "@/components/QuizEditor";
import { LEVELS, LEVEL_LABELS, SEGMENTS } from "@/config/site";
import { addLesson, deleteCourse, deleteLesson, updateCourse, updateLesson } from "../../actions";
import type { Course, Lesson, QuizQuestion } from "@/lib/types";

export default async function EditCoursePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; ok?: string }>;
}) {
  const { id } = await params;
  const { error, ok } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from("courses").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const course = data as Course;
  const { data: lessonData } = await supabase.from("lessons").select("*").eq("course_id", id).order("position");
  const lessons = (lessonData ?? []) as Lesson[];
  const { data: quizData } = lessons.length
    ? await supabase.from("quiz_questions").select("*").in("lesson_id", lessons.map((l) => l.id)).order("position")
    : { data: [] as QuizQuestion[] };
  const quizByLesson = new Map<string, QuizQuestion[]>();
  for (const q of (quizData ?? []) as QuizQuestion[]) quizByLesson.set(q.lesson_id, [...(quizByLesson.get(q.lesson_id) ?? []), q]);

  return (
    <div className="space-y-8">
      <div>
        <Link href="/admin/courses" className="text-sm text-stone-600 hover:text-orange-700">← All courses</Link>
        <h1 className="mt-2 text-3xl font-bold text-stone-900">{course.title}</h1>
        <p className="text-sm text-stone-600">
          {course.status === "published" ? (
            <>Published. <Link href={`/courses/${course.slug}`} className="font-semibold text-orange-700 underline">View public page</Link></>
          ) : "Draft: not visible to the public."}
        </p>
      </div>
      <Flash error={error} ok={ok} />

      <form action={updateCourse} className="card grid gap-4 sm:grid-cols-2">
        <input type="hidden" name="id" value={course.id} />
        <div className="sm:col-span-2">
          <label className="label">Title</label>
          <input name="title" required defaultValue={course.title} className="input" />
        </div>
        <div>
          <label className="label">URL slug</label>
          <input name="slug" required defaultValue={course.slug} className="input" pattern="[a-z0-9]+(-[a-z0-9]+)*" />
        </div>
        <div>
          <label className="label">Level</label>
          <select name="level" defaultValue={course.level} className="input">
            {LEVELS.map((l) => <option key={l} value={l}>{l} · {LEVEL_LABELS[l]}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="label">Subtitle</label>
          <input name="subtitle" defaultValue={course.subtitle ?? ""} className="input" />
        </div>
        <div className="sm:col-span-2">
          <label className="label">Description</label>
          <textarea name="description" rows={5} defaultValue={course.description ?? ""} className="input" />
        </div>
        <fieldset className="sm:col-span-2">
          <legend className="label">Who it is for</legend>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {SEGMENTS.map((s) => (
              <label key={s.value} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="audience" value={s.value} defaultChecked={course.audience.includes(s.value)} className="h-4 w-4 accent-orange-600" />
                {s.label}
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label className="label">Price in rupees (0 = free)</label>
          <input name="price_inr" type="number" min={0} defaultValue={course.price_inr} className="input" />
        </div>
        <div>
          <label className="label">Price in US dollars (0 = free)</label>
          <input name="price_usd" type="number" min={0} defaultValue={course.price_usd} className="input" />
        </div>
        <div className="sm:col-span-2">
          <label className="label">What you will learn (one outcome per line, up to 12)</label>
          <textarea name="outcomes" rows={5} defaultValue={course.outcomes.join("\n")} className="input" />
        </div>
        <fieldset className="grid gap-4 rounded-lg border border-stone-200 p-4 sm:col-span-2 sm:grid-cols-3">
          <legend className="px-1 text-sm font-semibold text-stone-700">Live tutoring package (optional)</legend>
          <div>
            <label className="label">Live sessions included</label>
            <input name="live_sessions_included" type="number" min={0} max={500} defaultValue={course.live_sessions_included ?? ""} className="input" />
          </div>
          <div>
            <label className="label">Minutes per session</label>
            <input name="live_session_minutes" type="number" min={5} max={600} defaultValue={course.live_session_minutes ?? ""} className="input" />
          </div>
          <div className="sm:col-span-3">
            <label className="label">Package details (shown on the course page)</label>
            <textarea name="live_package_note" rows={3} maxLength={1000} defaultValue={course.live_package_note ?? ""} className="input" />
          </div>
        </fieldset>
        <label className="flex items-center gap-2 text-sm text-stone-800 sm:col-span-2">
          <input type="checkbox" name="certificate" defaultChecked={course.certificate} className="h-4 w-4 accent-orange-600" />
          Issue a certificate of completion when a learner finishes every lesson
        </label>
        <label className="flex items-center gap-2 text-sm text-stone-800 sm:col-span-2">
          <input type="checkbox" name="price_on_request" defaultChecked={course.price_on_request} className="h-4 w-4 accent-orange-600" />
          Show &ldquo;Price on request&rdquo; instead of a price (the prices above are then ignored)
        </label>
        <div>
          <label className="label">Status</label>
          <select name="status" defaultValue={course.status} className="input">
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </div>
        <div className="flex items-end"><SubmitButton>Save course</SubmitButton></div>
      </form>

      <section>
        <h2 className="text-xl font-semibold text-stone-900">Lessons ({lessons.length})</h2>
        <ul className="mt-3 space-y-3">
          {lessons.map((l) => (
            <li key={l.id} className="card">
              <details>
                <summary className="flex cursor-pointer list-none items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-stone-100 text-xs font-semibold">{l.position}</span>
                  <span className="hindi flex-1 font-medium text-stone-900">{l.title}</span>
                  <span className="badge-muted capitalize">{l.kind}</span>
                  {l.is_preview && <span className="badge">Preview</span>}
                  <span className="text-sm font-semibold text-orange-700">Edit</span>
                </summary>
                <form action={updateLesson} className="mt-4 space-y-4">
                  <input type="hidden" name="id" value={l.id} />
                  <input type="hidden" name="course_id" value={course.id} />
                  <LessonFields lesson={l} />
                  <div className="w-32">
                    <label className="label">Position</label>
                    <input name="position" type="number" min={0} defaultValue={l.position} className="input" />
                  </div>
                  <SubmitButton>Save lesson</SubmitButton>
                </form>
                <form action={deleteLesson} className="mt-3">
                  <input type="hidden" name="id" value={l.id} />
                  <input type="hidden" name="course_id" value={course.id} />
                  <SubmitButton className="btn-danger" pendingText="Deleting…">Delete lesson</SubmitButton>
                </form>
                <QuizEditor courseId={course.id} lessonId={l.id} questions={quizByLesson.get(l.id) ?? []} />
              </details>
            </li>
          ))}
          {lessons.length === 0 && <li className="card text-sm text-stone-600">No lessons yet.</li>}
        </ul>

        <h3 className="mt-6 text-lg font-semibold text-stone-900">Add a lesson</h3>
        <form action={addLesson} className="card mt-3 space-y-4">
          <input type="hidden" name="course_id" value={course.id} />
          <LessonFields />
          <SubmitButton pendingText="Adding…">Add lesson</SubmitButton>
        </form>
      </section>

      <section className="rounded-xl border border-red-200 bg-red-50 p-5">
        <h2 className="font-semibold text-red-900">Danger zone</h2>
        <p className="mt-1 text-sm text-red-800">Deleting a course also deletes its lessons, cohorts, enrollments and progress.</p>
        <form action={deleteCourse} className="mt-3">
          <input type="hidden" name="id" value={course.id} />
          <SubmitButton className="btn-danger" pendingText="Deleting…">Delete this course</SubmitButton>
        </form>
      </section>
    </div>
  );
}
