import { createClient } from "@/lib/supabase/server";
import { Flash } from "@/components/Flash";
import { SubmitButton } from "@/components/SubmitButton";
import { enrollUser, setEnrollmentStatus } from "../actions";

interface Row {
  id: string;
  status: string;
  source: string;
  created_at: string;
  learner: { full_name: string | null; email: string | null } | null;
  course: { title: string } | null;
  cohort: { title: string } | null;
}

export default async function AdminEnrollments({ searchParams }: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  const { error, ok } = await searchParams;
  const supabase = await createClient();
  const [{ data }, { data: courses }, { data: cohorts }] = await Promise.all([
    supabase
      .from("enrollments")
      .select("id, status, source, created_at, learner:profiles(full_name, email), course:courses(title), cohort:cohorts(title)")
      .order("created_at", { ascending: false })
      .limit(200),
    supabase.from("courses").select("id, title").order("title"),
    supabase.from("cohorts").select("id, title, course_id").in("status", ["open", "running"]).order("title"),
  ]);
  const rows = (data ?? []) as unknown as Row[];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-stone-900">Enrollments</h1>
        <p className="mt-1 max-w-2xl text-sm text-stone-600">
          Until online payments are live, enroll learners manually here after they pay. The learner must have signed in with Google once.
        </p>
      </div>
      <Flash error={error} ok={ok} />

      <form action={enrollUser} className="card grid gap-4 sm:grid-cols-4">
        <div className="sm:col-span-4"><h2 className="font-semibold text-stone-900">Enroll a learner</h2></div>
        <div>
          <label className="label">Learner email</label>
          <input name="email" type="email" required className="input" />
        </div>
        <div>
          <label className="label">Course</label>
          <select name="course_id" required defaultValue="" className="input">
            <option value="" disabled>Select…</option>
            {(courses ?? []).map((c: { id: string; title: string }) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Cohort (optional)</label>
          <select name="cohort_id" defaultValue="" className="input">
            <option value="">Self-paced, no cohort</option>
            {(cohorts ?? []).map((c: { id: string; title: string }) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        </div>
        <div className="flex items-end"><SubmitButton pendingText="Enrolling…">Enroll</SubmitButton></div>
      </form>

      <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
        <table className="min-w-full divide-y divide-stone-200">
          <thead><tr><th className="th">Learner</th><th className="th">Course</th><th className="th">Cohort</th><th className="th">Source</th><th className="th">Status</th></tr></thead>
          <tbody className="divide-y divide-stone-100">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="td"><span className="font-medium">{r.learner?.full_name ?? "Unnamed"}</span><br /><span className="text-xs text-stone-500">{r.learner?.email}</span></td>
                <td className="td">{r.course?.title}</td>
                <td className="td">{r.cohort?.title ?? "—"}</td>
                <td className="td capitalize">{r.source}</td>
                <td className="td">
                  <form action={setEnrollmentStatus} className="flex items-center gap-2">
                    <input type="hidden" name="id" value={r.id} />
                    <select name="status" defaultValue={r.status} className="input w-auto py-1.5" aria-label="Enrollment status">
                      <option value="active">active</option>
                      <option value="completed">completed</option>
                      <option value="cancelled">cancelled</option>
                    </select>
                    <SubmitButton className="btn-secondary px-3 py-1.5" pendingText="…">Save</SubmitButton>
                  </form>
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td className="td text-stone-500" colSpan={5}>No enrollments yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
