import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { Flash } from "@/components/Flash";
import { LocalDateTimeInput } from "@/components/LocalDateTimeInput";
import { LocalTime } from "@/components/LocalTime";
import { SubmitButton } from "@/components/SubmitButton";
import { addSession, deleteSession, updateSession } from "../../actions";
import type { Cohort, Course, LiveSession } from "@/lib/types";

interface RosterRow {
  id: string;
  status: string;
  learner: { id: string; full_name: string | null; email: string | null; country: string | null; timezone: string | null; level: string | null } | null;
}

export default async function TutorCohortPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; ok?: string }>;
}) {
  const { id } = await params;
  const { error, ok } = await searchParams;
  const profile = await requireRole(["tutor", "admin"]);
  const supabase = await createClient();

  const { data: cohortData } = await supabase.from("cohorts").select("*").eq("id", id).maybeSingle();
  if (!cohortData) notFound();
  const cohort = cohortData as Cohort;
  if (profile.role !== "admin" && cohort.tutor_id !== profile.id) notFound();

  const [{ data: courseData }, { data: roster }, { data: sessionData }, { data: progress }, { data: lessons }] = await Promise.all([
    supabase.from("courses").select("*").eq("id", cohort.course_id).single(),
    supabase
      .from("enrollments")
      .select("id, status, learner:profiles(id, full_name, email, country, timezone, level)")
      .eq("cohort_id", id)
      .in("status", ["active", "completed"]),
    supabase.from("live_sessions").select("*").eq("cohort_id", id).order("starts_at", { ascending: false }),
    supabase.from("lesson_progress").select("user_id, lesson_id"),
    supabase.from("lessons").select("id").eq("course_id", cohort.course_id),
  ]);

  const course = courseData as Course;
  const learners = (roster ?? []) as unknown as RosterRow[];
  const sessions = (sessionData ?? []) as LiveSession[];
  const lessonIds = new Set(((lessons ?? []) as { id: string }[]).map((l) => l.id));
  const doneBy = new Map<string, number>();
  for (const p of (progress ?? []) as { user_id: string; lesson_id: string }[]) {
    if (lessonIds.has(p.lesson_id)) doneBy.set(p.user_id, (doneBy.get(p.user_id) ?? 0) + 1);
  }

  return (
    <div className="space-y-8">
      <div>
        <Link href="/tutor" className="text-sm text-stone-600 hover:text-orange-700">← My cohorts</Link>
        <h1 className="mt-2 text-3xl font-bold text-stone-900">{cohort.title}</h1>
        <p className="text-stone-600">{course.title} · {cohort.schedule_note ?? "Schedule to be confirmed"}</p>
      </div>
      <Flash error={error} ok={ok} />

      <section>
        <h2 className="text-xl font-semibold text-stone-900">Learners ({learners.length} / {cohort.capacity})</h2>
        {learners.length === 0 ? (
          <p className="card mt-3 text-sm text-stone-600">No learners are enrolled in this cohort yet.</p>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-xl border border-stone-200 bg-white">
            <table className="min-w-full divide-y divide-stone-200">
              <thead><tr><th className="th">Name</th><th className="th">Email</th><th className="th">Country</th><th className="th">Time zone</th><th className="th">Level</th><th className="th">Progress</th></tr></thead>
              <tbody className="divide-y divide-stone-100">
                {learners.map((r) => (
                  <tr key={r.id}>
                    <td className="td font-medium">{r.learner?.full_name ?? "Unnamed"}</td>
                    <td className="td">{r.learner?.email}</td>
                    <td className="td">{r.learner?.country ?? "—"}</td>
                    <td className="td">{r.learner?.timezone ?? "—"}</td>
                    <td className="td">{r.learner?.level ?? "—"}</td>
                    <td className="td">{r.learner ? `${doneBy.get(r.learner.id) ?? 0} / ${lessonIds.size} lessons` : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section>
        <h2 className="text-xl font-semibold text-stone-900">Schedule a live class</h2>
        <form action={addSession} className="card mt-3 grid gap-4 sm:grid-cols-2">
          <input type="hidden" name="cohort_id" value={id} />
          <div className="sm:col-span-2">
            <label htmlFor="title" className="label">Title</label>
            <input id="title" name="title" required maxLength={200} className="input" placeholder="Class 1: Greetings" />
          </div>
          <div>
            <label className="label">Start time (your device&apos;s time zone)</label>
            <LocalDateTimeInput name="starts_at" />
          </div>
          <div>
            <label htmlFor="duration_min" className="label">Duration (minutes)</label>
            <input id="duration_min" name="duration_min" type="number" min={1} defaultValue={60} className="input" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="meeting_url" className="label">Meeting link (Zoom, Google Meet…)</label>
            <input id="meeting_url" name="meeting_url" type="url" className="input" placeholder="https://" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="notes" className="label">Notes for learners (optional)</label>
            <textarea id="notes" name="notes" rows={2} className="input" />
          </div>
          <div className="sm:col-span-2"><SubmitButton pendingText="Scheduling…">Schedule class</SubmitButton></div>
        </form>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-stone-900">Classes</h2>
        {sessions.length === 0 ? (
          <p className="card mt-3 text-sm text-stone-600">No classes yet.</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {sessions.map((s) => (
              <li key={s.id} className="card">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-stone-900">{s.title}</p>
                    <p className="text-sm text-stone-600"><LocalTime iso={s.starts_at} /> · {s.duration_min} min</p>
                  </div>
                  <form action={deleteSession}>
                    <input type="hidden" name="cohort_id" value={id} />
                    <input type="hidden" name="session_id" value={s.id} />
                    <SubmitButton className="btn-danger" pendingText="Deleting…">Delete</SubmitButton>
                  </form>
                </div>
                <details className="mt-3">
                  <summary className="cursor-pointer text-sm font-semibold text-orange-700">Edit link, recording and notes</summary>
                  <form action={updateSession} className="mt-3 space-y-3">
                    <input type="hidden" name="cohort_id" value={id} />
                    <input type="hidden" name="session_id" value={s.id} />
                    <div>
                      <label className="label">Meeting link</label>
                      <input name="meeting_url" type="url" defaultValue={s.meeting_url ?? ""} className="input" />
                    </div>
                    <div>
                      <label className="label">Recording link (shown to learners once added)</label>
                      <input name="recording_url" type="url" defaultValue={s.recording_url ?? ""} className="input" placeholder="https://" />
                    </div>
                    <div>
                      <label className="label">Notes</label>
                      <textarea name="notes" rows={2} defaultValue={s.notes ?? ""} className="input" />
                    </div>
                    <SubmitButton>Save changes</SubmitButton>
                  </form>
                </details>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
