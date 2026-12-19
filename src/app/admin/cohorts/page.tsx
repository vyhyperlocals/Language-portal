import { createClient } from "@/lib/supabase/server";
import { Flash } from "@/components/Flash";
import { SubmitButton } from "@/components/SubmitButton";
import { createCohort, updateCohort } from "../actions";
import type { Course, Profile } from "@/lib/types";

interface CohortRow {
  id: string;
  title: string;
  status: string;
  tutor_id: string | null;
  starts_on: string | null;
  schedule_note: string | null;
  capacity: number;
  course: { title: string } | null;
}

export default async function AdminCohorts({ searchParams }: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  const { error, ok } = await searchParams;
  const supabase = await createClient();
  const [{ data: cohortData }, { data: courseData }, { data: tutorData }] = await Promise.all([
    supabase.from("cohorts").select("id, title, status, tutor_id, starts_on, schedule_note, capacity, course:courses(title)").order("created_at", { ascending: false }),
    supabase.from("courses").select("id, title").order("title"),
    supabase.from("profiles").select("id, full_name, email").in("role", ["tutor", "admin"]).order("full_name"),
  ]);
  const cohorts = (cohortData ?? []) as unknown as CohortRow[];
  const courses = (courseData ?? []) as Pick<Course, "id" | "title">[];
  const tutors = (tutorData ?? []) as Pick<Profile, "id" | "full_name" | "email">[];
  const tutorOptions = (
    <>
      <option value="">No tutor yet</option>
      {tutors.map((t) => <option key={t.id} value={t.id}>{t.full_name ?? t.email}</option>)}
    </>
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-stone-900">Cohorts</h1>
        <p className="mt-1 text-sm text-stone-600">A cohort is one group of learners taking a course together with a tutor.</p>
      </div>
      <Flash error={error} ok={ok} />

      <section>
        <h2 className="text-xl font-semibold text-stone-900">New cohort</h2>
        <form action={createCohort} className="card mt-3 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Course</label>
            <select name="course_id" required className="input" defaultValue="">
              <option value="" disabled>Select a course…</option>
              {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Cohort name</label>
            <input name="title" required className="input" placeholder="Spoken Hindi: January evening batch" />
          </div>
          <div>
            <label className="label">Tutor</label>
            <select name="tutor_id" className="input">{tutorOptions}</select>
          </div>
          <div>
            <label className="label">Capacity</label>
            <input name="capacity" type="number" min={1} defaultValue={12} className="input" />
          </div>
          <div>
            <label className="label">Start date</label>
            <input name="starts_on" type="date" className="input" />
          </div>
          <div>
            <label className="label">End date</label>
            <input name="ends_on" type="date" className="input" />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Schedule note (shown to learners)</label>
            <input name="schedule_note" className="input" placeholder="Mon and Wed, 7:30 PM IST" />
          </div>
          <div className="sm:col-span-2"><SubmitButton pendingText="Creating…">Create cohort</SubmitButton></div>
        </form>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-stone-900">All cohorts</h2>
        <ul className="mt-3 space-y-3">
          {cohorts.map((c) => (
            <li key={c.id} className="card">
              <p className="font-semibold text-stone-900">{c.title}</p>
              <p className="text-sm text-stone-600">{c.course?.title} · capacity {c.capacity}</p>
              <form action={updateCohort} className="mt-3 grid gap-3 sm:grid-cols-5">
                <input type="hidden" name="id" value={c.id} />
                <select name="tutor_id" defaultValue={c.tutor_id ?? ""} className="input" aria-label="Tutor">{tutorOptions}</select>
                <select name="status" defaultValue={c.status} className="input" aria-label="Status">
                  <option value="open">Open</option>
                  <option value="running">Running</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                <input name="starts_on" type="date" defaultValue={c.starts_on ?? ""} className="input" aria-label="Start date" />
                <input name="schedule_note" defaultValue={c.schedule_note ?? ""} className="input" aria-label="Schedule note" placeholder="Schedule note" />
                <SubmitButton className="btn-secondary" pendingText="…">Update</SubmitButton>
              </form>
            </li>
          ))}
          {cohorts.length === 0 && <li className="card text-sm text-stone-600">No cohorts yet.</li>}
        </ul>
      </section>
    </div>
  );
}
