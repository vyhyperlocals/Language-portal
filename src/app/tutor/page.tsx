import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { LocalTime } from "@/components/LocalTime";

interface CohortRow {
  id: string;
  title: string;
  status: string;
  starts_on: string | null;
  schedule_note: string | null;
  capacity: number;
  course: { title: string; level: string } | null;
}

export default async function TutorHome() {
  const profile = await requireRole(["tutor", "admin"]);
  const supabase = await createClient();

  const { data: cohortData } = await supabase
    .from("cohorts")
    .select("id, title, status, starts_on, schedule_note, capacity, course:courses(title, level)")
    .eq("tutor_id", profile.id)
    .in("status", ["open", "running"])
    .order("starts_on");
  const cohorts = (cohortData ?? []) as unknown as CohortRow[];
  const ids = cohorts.map((c) => c.id);

  const [{ data: enr }, { data: next }] = ids.length
    ? await Promise.all([
        supabase.from("enrollments").select("cohort_id").in("cohort_id", ids).in("status", ["active", "completed"]),
        supabase
          .from("live_sessions")
          .select("id, title, starts_at, cohort_id")
          .in("cohort_id", ids)
          .gte("starts_at", new Date().toISOString())
          .order("starts_at")
          .limit(5),
      ])
    : [{ data: [] }, { data: [] }];

  const counts = new Map<string, number>();
  for (const e of (enr ?? []) as { cohort_id: string }[]) counts.set(e.cohort_id, (counts.get(e.cohort_id) ?? 0) + 1);
  const upcoming = (next ?? []) as { id: string; title: string; starts_at: string; cohort_id: string }[];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-stone-900">Tutor portal</h1>
        <p className="mt-1 text-stone-600">Your cohorts and upcoming classes.</p>
      </div>

      <section>
        <h2 className="text-xl font-semibold text-stone-900">Upcoming classes</h2>
        {upcoming.length === 0 ? (
          <p className="card mt-3 text-sm text-stone-600">No upcoming classes. Open a cohort to schedule one.</p>
        ) : (
          <ul className="mt-3 divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
            {upcoming.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-2 px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-stone-900">{s.title}</p>
                  <p className="text-xs text-stone-600"><LocalTime iso={s.starts_at} /></p>
                </div>
                <Link href={`/tutor/cohorts/${s.cohort_id}`} className="btn-secondary px-3 py-1.5">Open cohort</Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-xl font-semibold text-stone-900">My cohorts</h2>
        {cohorts.length === 0 ? (
          <p className="card mt-3 text-sm text-stone-600">
            No cohorts assigned yet. An administrator assigns cohorts to tutors.
          </p>
        ) : (
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {cohorts.map((c) => (
              <Link key={c.id} href={`/tutor/cohorts/${c.id}`} className="card transition hover:border-orange-300 hover:shadow-md">
                <div className="flex items-center gap-2">
                  <span className="badge">{c.course?.level}</span>
                  <span className="badge-muted capitalize">{c.status}</span>
                </div>
                <h3 className="mt-2 font-semibold text-stone-900">{c.title}</h3>
                <p className="text-sm text-stone-600">{c.course?.title}</p>
                <p className="mt-2 text-sm text-stone-600">
                  {counts.get(c.id) ?? 0} / {c.capacity} learners · starts {formatDate(c.starts_on)}
                </p>
                {c.schedule_note && <p className="text-sm text-stone-600">{c.schedule_note}</p>}
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
