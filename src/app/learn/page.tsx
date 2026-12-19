import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { LocalTime } from "@/components/LocalTime";
import { LEVEL_LABELS } from "@/config/site";

interface EnrollmentRow {
  id: string;
  status: string;
  course: { id: string; slug: string; title: string; level: string } | null;
  cohort: { id: string; title: string; schedule_note: string | null } | null;
}
interface SessionRow {
  id: string;
  title: string;
  starts_at: string;
  duration_min: number;
  meeting_url: string | null;
  recording_url: string | null;
  cohort: { title: string; course: { title: string } | null } | null;
}

export default async function LearnDashboard() {
  const profile = await requireRole(["learner", "tutor", "admin"]);
  const supabase = await createClient();
  const nowIso = new Date(Date.now() - 60 * 60 * 1000).toISOString(); // keep sessions visible for 1h after start

  const [{ data: enr }, { data: upcoming }, { data: recordings }, { data: lessons }, { data: progress }] = await Promise.all([
    supabase
      .from("enrollments")
      .select("id, status, course:courses(id, slug, title, level), cohort:cohorts(id, title, schedule_note)")
      .eq("user_id", profile.id)
      .in("status", ["active", "completed"])
      .order("created_at", { ascending: false }),
    supabase
      .from("live_sessions")
      .select("id, title, starts_at, duration_min, meeting_url, recording_url, cohort:cohorts(title, course:courses(title))")
      .gte("starts_at", nowIso)
      .order("starts_at")
      .limit(5),
    supabase
      .from("live_sessions")
      .select("id, title, starts_at, duration_min, meeting_url, recording_url, cohort:cohorts(title, course:courses(title))")
      .not("recording_url", "is", null)
      .order("starts_at", { ascending: false })
      .limit(8),
    supabase.from("lessons").select("id, course_id"),
    supabase.from("lesson_progress").select("lesson_id").eq("user_id", profile.id),
  ]);

  const enrollments = (enr ?? []) as unknown as EnrollmentRow[];
  const sessions = (upcoming ?? []) as unknown as SessionRow[];
  const recs = (recordings ?? []) as unknown as SessionRow[];
  const done = new Set((progress ?? []).map((p: { lesson_id: string }) => p.lesson_id));
  const lessonsByCourse = new Map<string, string[]>();
  for (const l of (lessons ?? []) as { id: string; course_id: string }[]) {
    lessonsByCourse.set(l.course_id, [...(lessonsByCourse.get(l.course_id) ?? []), l.id]);
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-stone-900">
          Namaste{profile.full_name ? `, ${profile.full_name.split(" ")[0]}` : ""}! <span className="hindi">नमस्ते</span>
        </h1>
        <p className="mt-1 text-stone-600">Here is what is happening in your Hindi learning.</p>
      </div>

      <section aria-labelledby="live-heading">
        <h2 id="live-heading" className="text-xl font-semibold text-stone-900">Upcoming live classes</h2>
        {sessions.length === 0 ? (
          <p className="card mt-3 text-sm text-stone-600">
            No live classes scheduled yet. When your tutor schedules a class it will appear here, in your own time zone.
          </p>
        ) : (
          <ul className="mt-3 space-y-3">
            {sessions.map((s) => (
              <li key={s.id} className="card flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-stone-900">{s.title}</p>
                  <p className="text-sm text-stone-600">
                    {s.cohort?.course?.title} · <LocalTime iso={s.starts_at} /> · {s.duration_min} min
                  </p>
                </div>
                {s.meeting_url ? (
                  <a href={s.meeting_url} target="_blank" rel="noopener noreferrer" className="btn-primary">Join class</a>
                ) : (
                  <span className="badge-muted">Link coming soon</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="courses-heading">
        <h2 id="courses-heading" className="text-xl font-semibold text-stone-900">My courses</h2>
        {enrollments.length === 0 ? (
          <div className="card mt-3 text-sm text-stone-600">
            You are not enrolled in a course yet.{" "}
            <Link href="/courses" className="font-semibold text-orange-700 underline">Browse courses</Link>
            {" "}or{" "}
            <Link href="/demo" className="font-semibold text-orange-700 underline">book a free demo class</Link>.
          </div>
        ) : (
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {enrollments.map((e) => {
              if (!e.course) return null;
              const ids = lessonsByCourse.get(e.course.id) ?? [];
              const completed = ids.filter((id) => done.has(id)).length;
              const pct = ids.length ? Math.round((completed / ids.length) * 100) : 0;
              return (
                <Link key={e.id} href={`/learn/courses/${e.course.slug}`} className="card transition hover:border-orange-300 hover:shadow-md">
                  <div className="flex items-center gap-2">
                    <span className="badge">{e.course.level}</span>
                    <span className="text-xs text-stone-500">{LEVEL_LABELS[e.course.level]}</span>
                  </div>
                  <h3 className="mt-2 font-semibold text-stone-900">{e.course.title}</h3>
                  {e.cohort && <p className="text-sm text-stone-600">{e.cohort.title}{e.cohort.schedule_note ? ` · ${e.cohort.schedule_note}` : ""}</p>}
                  <div className="mt-4" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Course progress">
                    <div className="h-2 overflow-hidden rounded-full bg-stone-100">
                      <div className="h-full rounded-full bg-orange-600" style={{ width: `${pct}%` }} />
                    </div>
                    <p className="mt-1 text-xs text-stone-600">{completed} of {ids.length} lessons · {pct}%</p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <section aria-labelledby="rec-heading">
        <h2 id="rec-heading" className="text-xl font-semibold text-stone-900">Class recordings</h2>
        {recs.length === 0 ? (
          <p className="card mt-3 text-sm text-stone-600">Recordings of your live classes will appear here after each session.</p>
        ) : (
          <ul className="mt-3 divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
            {recs.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-stone-900">{s.title}</p>
                  <p className="text-xs text-stone-600">{s.cohort?.course?.title} · <LocalTime iso={s.starts_at} /></p>
                </div>
                <a href={s.recording_url!} target="_blank" rel="noopener noreferrer" className="btn-secondary px-3 py-1.5">Watch recording</a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
