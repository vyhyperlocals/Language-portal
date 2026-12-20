import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { Flash } from "@/components/Flash";
import { LocalTime } from "@/components/LocalTime";

interface Row {
  id: string;
  status: "submitted" | "reviewed";
  duration_sec: number | null;
  created_at: string;
  learner: { full_name: string | null; email: string | null } | null;
  lesson: { title: string } | null;
  course: { title: string } | null;
}

export default async function SpeakingQueue({ searchParams }: { searchParams: Promise<{ tab?: string; ok?: string; error?: string }> }) {
  await requireRole(["tutor", "admin"]);
  const { tab, ok, error } = await searchParams;
  const reviewed = tab === "reviewed";
  const supabase = await createClient();

  // Row level security only returns recordings from courses this person teaches (admins see all).
  const { data } = await supabase
    .from("speaking_submissions")
    .select("id, status, duration_sec, created_at, learner:profiles!learner_id(full_name, email), lesson:lessons(title), course:courses(title)")
    .eq("status", reviewed ? "reviewed" : "submitted")
    .order("created_at", { ascending: !reviewed })
    .limit(100);
  const rows = (data ?? []) as unknown as Row[];

  const tabClass = (active: boolean) =>
    `rounded-full px-3.5 py-1.5 text-sm font-medium ${active ? "bg-navy-900 text-white" : "bg-white text-stone-700 ring-1 ring-stone-300 hover:bg-orange-50"}`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-navy-900">Speaking tasks</h1>
        <p className="mt-1 text-stone-600">Recordings from your learners. Listen, score the rubric and send feedback. The oldest waiting recording comes first.</p>
      </div>
      <Flash error={error} ok={ok} />
      <nav className="flex gap-2" aria-label="Filter recordings">
        <Link href="/tutor/speaking" className={tabClass(!reviewed)} aria-current={!reviewed ? "page" : undefined}>Waiting for feedback</Link>
        <Link href="/tutor/speaking?tab=reviewed" className={tabClass(reviewed)} aria-current={reviewed ? "page" : undefined}>Reviewed</Link>
      </nav>

      {rows.length === 0 ? (
        <p className="card text-sm text-stone-600">{reviewed ? "Nothing reviewed yet." : "No recordings are waiting. Nicely done."}</p>
      ) : (
        <ul className="divide-y divide-stone-200 overflow-hidden rounded-xl border border-stone-200 bg-white">
          {rows.map((r) => (
            <li key={r.id}>
              <Link href={`/tutor/speaking/${r.id}`} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 hover:bg-stone-50">
                <div className="min-w-0">
                  <p className="font-semibold text-stone-900">{r.learner?.full_name ?? r.learner?.email ?? "Learner"}</p>
                  <p className="text-xs text-stone-600">{r.course?.title} · <span className="hindi">{r.lesson?.title}</span></p>
                </div>
                <p className="text-xs text-stone-600">
                  <LocalTime iso={r.created_at} />
                  {r.duration_sec ? ` · ${Math.floor(r.duration_sec / 60)}:${String(r.duration_sec % 60).padStart(2, "0")}` : ""}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
