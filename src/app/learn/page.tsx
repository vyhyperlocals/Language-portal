import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { LocalTime } from "@/components/LocalTime";
import { Countdown } from "@/components/Countdown";
import { Icon } from "@/components/Icon";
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
interface LessonRow {
  id: string;
  course_id: string;
  position: number;
  title: string;
  module: string | null;
  kind: string;
  duration_min: number | null;
}

interface CourseProgress {
  enrollment: EnrollmentRow;
  lessons: LessonRow[];
  done: number;
  total: number;
  pct: number;
  next: LessonRow | null;
  lastActivity: number;
  modules: { name: string; done: number; total: number }[];
}

const ring = (pct: number) => ({
  background: `conic-gradient(#e0b94f ${pct * 3.6}deg, rgba(255,255,255,0.16) 0deg)`,
});

export default async function LearnDashboard() {
  const profile = await requireRole(["learner", "tutor", "admin"]);
  const supabase = await createClient();
  const nowIso = new Date(Date.now() - 60 * 60 * 1000).toISOString(); // keep sessions visible for 1h after start

  const [{ data: enr }, { data: upcoming }, { data: recordings }, { data: lessonData }, { data: progress }] = await Promise.all([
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
      .limit(6),
    supabase
      .from("live_sessions")
      .select("id, title, starts_at, duration_min, meeting_url, recording_url, cohort:cohorts(title, course:courses(title))")
      .not("recording_url", "is", null)
      .order("starts_at", { ascending: false })
      .limit(8),
    supabase.from("lessons").select("id, course_id, position, title, module, kind, duration_min").order("position"),
    supabase.from("lesson_progress").select("lesson_id, completed_at").eq("user_id", profile.id),
  ]);

  const enrollments = (enr ?? []) as unknown as EnrollmentRow[];
  const sessions = (upcoming ?? []) as unknown as SessionRow[];
  const recs = (recordings ?? []) as unknown as SessionRow[];
  const doneAt = new Map((progress ?? []).map((p: { lesson_id: string; completed_at: string }) => [p.lesson_id, +new Date(p.completed_at)]));
  const allLessons = (lessonData ?? []) as LessonRow[];

  const courses: CourseProgress[] = enrollments
    .filter((e) => e.course)
    .map((e) => {
      const lessons = allLessons.filter((l) => l.course_id === e.course!.id).sort((a, b) => a.position - b.position);
      const done = lessons.filter((l) => doneAt.has(l.id)).length;
      const modules: CourseProgress["modules"] = [];
      for (const l of lessons) {
        const name = l.module ?? "Lessons";
        let m = modules.find((x) => x.name === name);
        if (!m) modules.push((m = { name, done: 0, total: 0 }));
        m.total++;
        if (doneAt.has(l.id)) m.done++;
      }
      return {
        enrollment: e,
        lessons,
        done,
        total: lessons.length,
        pct: lessons.length ? Math.round((done / lessons.length) * 100) : 0,
        next: lessons.find((l) => !doneAt.has(l.id)) ?? null,
        lastActivity: Math.max(0, ...lessons.map((l) => doneAt.get(l.id) ?? 0)),
        modules,
      };
    });
  const focus = [...courses].sort((a, b) => b.lastActivity - a.lastActivity)[0] ?? null;
  const nextClass = sessions[0] ?? null;
  const firstName = profile.full_name?.split(" ")[0];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-stone-900">
          Namaste{firstName ? `, ${firstName}` : ""}! <span className="hindi">नमस्ते</span>
        </h1>
        <p className="mt-1 text-stone-600">Here is what is happening in your Hindi learning.</p>
      </div>

      {/* Continue + next class */}
      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <section aria-labelledby="continue-heading" className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-800 to-navy-950 p-6 text-white shadow-lg ring-2 ring-orange-400/60 sm:p-8">
          <span className="hindi pointer-events-none absolute -bottom-10 -right-2 select-none text-[11rem] font-bold leading-none text-orange-300/10" aria-hidden="true">हि</span>
          <div className="relative">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-orange-300">Continue where you left off</p>
            {focus ? (
              <div className="mt-4 flex flex-wrap items-center gap-6">
                <div
                  className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full"
                  style={ring(focus.pct)}
                  role="progressbar"
                  aria-valuenow={focus.pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${focus.enrollment.course!.title} progress`}
                >
                  <span className="flex h-[4.75rem] w-[4.75rem] items-center justify-center rounded-full bg-navy-900 font-display text-xl font-bold">{focus.pct}%</span>
                </div>
                <div className="min-w-0 flex-1">
                  <h2 id="continue-heading" className="font-display text-2xl font-bold">
                    {focus.next ? (
                      <span className="hindi">{focus.next.title}</span>
                    ) : (
                      "You have finished every lesson"
                    )}
                  </h2>
                  <p className="mt-1 text-sm text-navy-100">
                    {focus.enrollment.course!.title}
                    {focus.next?.module ? ` · ${focus.next.module}` : ""}
                  </p>
                  <p className="mt-1 text-xs text-navy-200">
                    {focus.done} of {focus.total} lessons done
                    {focus.next?.duration_min ? ` · next lesson about ${focus.next.duration_min} min` : ""}
                  </p>
                </div>
              </div>
            ) : (
              <h2 id="continue-heading" className="mt-4 font-display text-2xl font-bold">Start your Hindi journey</h2>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              {focus?.next ? (
                <Link href={`/learn/courses/${focus.enrollment.course!.slug}/lessons/${focus.next.id}`} className="inline-flex items-center gap-2 rounded-lg bg-orange-300 px-6 py-3 font-semibold text-navy-950 transition hover:-translate-y-0.5 hover:bg-orange-200">
                  {focus.done === 0 ? "Start the first lesson" : "Continue lesson"} <Icon name="arrow" className="h-4 w-4" />
                </Link>
              ) : focus ? (
                <Link href={`/learn/courses/${focus.enrollment.course!.slug}`} className="inline-flex items-center gap-2 rounded-lg bg-orange-300 px-6 py-3 font-semibold text-navy-950 hover:bg-orange-200">
                  Review the course <Icon name="arrow" className="h-4 w-4" />
                </Link>
              ) : (
                <>
                  <Link href="/courses" className="inline-flex items-center rounded-lg bg-orange-300 px-6 py-3 font-semibold text-navy-950 hover:bg-orange-200">Browse courses</Link>
                  <Link href="/demo" className="inline-flex items-center rounded-lg border border-orange-300/60 px-6 py-3 font-semibold text-orange-100 hover:bg-white/10">Book a free demo class</Link>
                </>
              )}
            </div>
          </div>
        </section>

        <section aria-labelledby="next-class-heading" className="card flex flex-col">
          <p className="eyebrow">Your next live class</p>
          {nextClass ? (
            <>
              <h2 id="next-class-heading" className="mt-2 font-display text-xl font-bold text-navy-900">{nextClass.title}</h2>
              <p className="text-sm text-stone-600">{nextClass.cohort?.course?.title}</p>
              <p className="mt-4 font-display text-2xl font-bold text-orange-700">
                <Countdown iso={nextClass.starts_at} durationMin={nextClass.duration_min} />
              </p>
              <p className="mt-1 text-sm text-stone-700"><LocalTime iso={nextClass.starts_at} /> · {nextClass.duration_min} min</p>
              <div className="mt-auto flex flex-wrap gap-2 pt-5">
                {nextClass.meeting_url ? (
                  <a href={nextClass.meeting_url} target="_blank" rel="noopener noreferrer" className="btn-primary">Join class</a>
                ) : (
                  <span className="badge-muted self-center">Link coming soon</span>
                )}
                <a href={`/learn/sessions/${nextClass.id}/ics`} className="btn-secondary">Add to calendar</a>
              </div>
            </>
          ) : (
            <>
              <h2 id="next-class-heading" className="mt-2 font-display text-xl font-bold text-navy-900">Nothing scheduled yet</h2>
              <p className="mt-2 text-sm text-stone-600">When your tutor schedules a class it appears here, in your own time zone, with a one-tap calendar reminder.</p>
            </>
          )}
        </section>
      </div>

      {sessions.length > 1 && (
        <section aria-labelledby="live-heading">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="live-heading" className="text-xl font-semibold text-stone-900">Coming up</h2>
            <Link href="/learn/profile#calendar" className="text-sm font-semibold text-orange-700 hover:underline">Subscribe in your calendar app</Link>
          </div>
          <ul className="mt-3 space-y-3">
            {sessions.slice(1).map((s) => (
              <li key={s.id} className="card flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-stone-900">{s.title}</p>
                  <p className="text-sm text-stone-600">
                    {s.cohort?.course?.title} · <LocalTime iso={s.starts_at} /> · {s.duration_min} min
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a href={`/learn/sessions/${s.id}/ics`} className="btn-secondary px-3 py-1.5">Add to calendar</a>
                  {s.meeting_url ? (
                    <a href={s.meeting_url} target="_blank" rel="noopener noreferrer" className="btn-primary px-3 py-1.5">Join class</a>
                  ) : (
                    <span className="badge-muted">Link coming soon</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="courses-heading">
        <h2 id="courses-heading" className="text-xl font-semibold text-stone-900">My courses and progress</h2>
        {courses.length === 0 ? (
          <div className="card mt-3 text-sm text-stone-600">
            You are not enrolled in a course yet.{" "}
            <Link href="/courses" className="font-semibold text-orange-700 underline">Browse courses</Link>
            {" "}or{" "}
            <Link href="/demo" className="font-semibold text-orange-700 underline">book a free demo class</Link>.
          </div>
        ) : (
          <div className="mt-3 grid gap-4 lg:grid-cols-2">
            {courses.map((c) => {
              const e = c.enrollment;
              return (
                <article key={e.id} className="card">
                  <div className="flex items-center gap-2">
                    <span className="badge">{e.course!.level}</span>
                    <span className="text-xs text-stone-500">{LEVEL_LABELS[e.course!.level]}</span>
                  </div>
                  <h3 className="mt-2 font-semibold text-stone-900">
                    <Link href={`/learn/courses/${e.course!.slug}`} className="hover:text-orange-700">{e.course!.title}</Link>
                  </h3>
                  {e.cohort && <p className="text-sm text-stone-600">{e.cohort.title}{e.cohort.schedule_note ? ` · ${e.cohort.schedule_note}` : ""}</p>}
                  <div className="mt-4" role="progressbar" aria-valuenow={c.pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${e.course!.title} overall progress`}>
                    <div className="h-2.5 overflow-hidden rounded-full bg-stone-100">
                      <div className="h-full rounded-full bg-orange-600" style={{ width: `${c.pct}%` }} />
                    </div>
                    <p className="mt-1 text-xs text-stone-600">{c.done} of {c.total} lessons · {c.pct}%</p>
                  </div>
                  {c.modules.length > 1 && (
                    <ul className="mt-4 space-y-2.5 border-t border-stone-100 pt-4">
                      {c.modules.map((m) => {
                        const p = m.total ? Math.round((m.done / m.total) * 100) : 0;
                        return (
                          <li key={m.name}>
                            <div className="flex items-baseline justify-between gap-3 text-xs">
                              <span className="font-medium text-stone-800">{m.name}</span>
                              <span className="shrink-0 text-stone-600">{m.done}/{m.total}</span>
                            </div>
                            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-stone-100" role="progressbar" aria-valuenow={p} aria-valuemin={0} aria-valuemax={100} aria-label={`${m.name} progress`}>
                              <div className={`h-full rounded-full ${p === 100 ? "bg-green-600" : "bg-orange-500"}`} style={{ width: `${p}%` }} />
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </article>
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
