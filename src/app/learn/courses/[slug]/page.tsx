import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { LocalTime } from "@/components/LocalTime";
import { Flash } from "@/components/Flash";
import { SupportThread } from "@/components/SupportThread";
import { parseVocab } from "@/lib/vocab";
import type { Course, Lesson, LiveSession } from "@/lib/types";

export default async function LearnCoursePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ error?: string; ask?: string }>;
}) {
  const { slug } = await params;
  const { error, ask } = await searchParams;
  const profile = await requireRole(["learner", "tutor", "admin"]);
  const supabase = await createClient();

  const { data: course } = await supabase.from("courses").select("*").eq("slug", slug).maybeSingle();
  if (!course) notFound();
  const c = course as Course;

  const { data: enrollment } = await supabase
    .from("enrollments")
    .select("id, cohort_id")
    .eq("user_id", profile.id)
    .eq("course_id", c.id)
    .in("status", ["active", "completed"])
    .maybeSingle();

  if (!enrollment) {
    return (
      <div className="card">
        <h1 className="text-xl font-semibold text-stone-900">{c.title}</h1>
        <p className="mt-2 text-sm text-stone-600">You are not enrolled in this course.</p>
        <Link href={`/courses/${c.slug}`} className="btn-primary mt-4">View course details</Link>
      </div>
    );
  }

  const [{ data: lessons }, { data: progress }, sessionsRes] = await Promise.all([
    supabase.from("lessons").select("id, position, title, kind, duration_min, video_url, audio_url").eq("course_id", c.id).order("position"),
    supabase.from("lesson_progress").select("lesson_id").eq("user_id", profile.id),
    enrollment.cohort_id
      ? supabase.from("live_sessions").select("*").eq("cohort_id", enrollment.cohort_id).order("starts_at")
      : Promise.resolve({ data: [] as LiveSession[] }),
  ]);

  const items = (lessons ?? []) as Pick<Lesson, "id" | "position" | "title" | "kind" | "duration_min" | "video_url" | "audio_url">[];
  const { data: contentRows } = await supabase.from("lessons").select("content").eq("course_id", c.id);
  const vocabCount = ((contentRows ?? []) as { content: string | null }[]).reduce((n, r) => n + parseVocab(r.content).length, 0);
  const { data: quizRows } = items.length
    ? await supabase.from("quiz_questions").select("lesson_id").in("lesson_id", items.map((l) => l.id))
    : { data: [] as { lesson_id: string }[] };
  const withQuiz = new Set((quizRows ?? []).map((q: { lesson_id: string }) => q.lesson_id));
  const done = new Set((progress ?? []).map((p: { lesson_id: string }) => p.lesson_id));
  const completed = items.filter((l) => done.has(l.id)).length;
  const pct = items.length ? Math.round((completed / items.length) * 100) : 0;
  const sessions = (sessionsRes.data ?? []) as LiveSession[];
  const nextLesson = items.find((l) => !done.has(l.id)) ?? items[0];

  return (
    <div className="space-y-8">
      <div>
        <Link href="/learn" className="text-sm text-stone-600 hover:text-orange-700">← Dashboard</Link>
        <h1 className="mt-2 font-display text-3xl font-bold text-navy-900">{c.title}</h1>
        <div className="mt-4 max-w-md" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Course progress">
          <div className="h-2 overflow-hidden rounded-full bg-stone-200">
            <div className="h-full rounded-full bg-orange-500" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-1 text-sm text-stone-600">{completed} of {items.length} lessons complete</p>
        </div>
        {c.certificate && items.length > 0 && completed === items.length && (
          <Link href={`/learn/courses/${c.slug}/certificate`} className="btn-gold mt-3 ml-2">
            Get your certificate
          </Link>
        )}
        {nextLesson && (
          <Link href={`/learn/courses/${c.slug}/lessons/${nextLesson.id}`} className="btn-primary mt-4">
            {completed === 0 ? "Start course" : completed === items.length ? "Review course" : "Continue learning"}
          </Link>
        )}
      </div>

      {vocabCount > 0 && (
        <section className="card flex flex-wrap items-center justify-between gap-3" aria-label="Vocabulary export">
          <div>
            <p className="font-semibold text-stone-900">Take the vocabulary with you</p>
            <p className="text-sm text-stone-600">{vocabCount} words and phrases from every lesson, ready for a spreadsheet or for Anki.</p>
          </div>
          <div className="flex gap-2">
            <a href={`/learn/export/vocab?course=${c.slug}&format=csv`} className="btn-secondary px-3 py-1.5" download>Download CSV</a>
            <a href={`/learn/export/vocab?course=${c.slug}&format=anki`} className="btn-secondary px-3 py-1.5" download>Anki file</a>
          </div>
        </section>
      )}

      <section>
        <h2 className="text-xl font-semibold text-stone-900">Lessons</h2>
        <ol className="mt-3 divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
          {items.map((l, i) => (
            <li key={l.id}>
              <Link href={`/learn/courses/${c.slug}/lessons/${l.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-stone-50">
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    done.has(l.id) ? "bg-green-600 text-white" : "bg-stone-100 text-stone-700"
                  }`}
                  aria-label={done.has(l.id) ? "Completed" : "Not completed"}
                >
                  {done.has(l.id) ? "✓" : i + 1}
                </span>
                <span className="hindi flex-1 text-sm text-stone-900">{l.title}</span>
                {l.video_url && <span className="badge-muted hidden sm:inline-flex">Video</span>}
                {l.audio_url && <span className="badge-muted hidden sm:inline-flex">Audio</span>}
                {withQuiz.has(l.id) && <span className="badge hidden sm:inline-flex">Quiz</span>}
                <span className="badge-muted capitalize">{l.kind}</span>
                {l.duration_min && <span className="hidden text-xs text-stone-500 sm:inline">{l.duration_min} min</span>}
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <Flash error={error} />

      {sessions.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold text-stone-900">Live classes for your cohort</h2>
          <ul className="mt-3 divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
            {sessions.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-stone-900">{s.title}</p>
                  <p className="text-xs text-stone-600"><LocalTime iso={s.starts_at} /> · {s.duration_min} min</p>
                  {s.notes && <p className="mt-1 text-xs text-stone-600">{s.notes}</p>}
                </div>
                <div className="flex flex-wrap gap-2">
                  {new Date(s.starts_at).getTime() > Date.now() && (
                    <a href={`/learn/sessions/${s.id}/ics`} className="btn-secondary px-3 py-1.5">Add to calendar</a>
                  )}
                  {s.recording_url && <a href={s.recording_url} target="_blank" rel="noopener noreferrer" className="btn-secondary px-3 py-1.5">Recording</a>}
                  {!s.recording_url && s.meeting_url && new Date(s.starts_at).getTime() > Date.now() - 2 * 60 * 60 * 1000 && (
                    <a href={s.meeting_url} target="_blank" rel="noopener noreferrer" className="btn-primary px-3 py-1.5">Join</a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <SupportThread
        courseId={c.id}
        lessonId={null}
        learnerId={profile.id}
        viewer={profile}
        redirectTo={`/learn/courses/${c.slug}`}
        prefill={ask?.slice(0, 1000)}
        heading="Course support"
        intro="Questions about the programme, your schedule or anything that is not tied to one lesson. Your tutor replies here."
      />
    </div>
  );
}
