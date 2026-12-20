import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { LocalTime } from "@/components/LocalTime";
import { SubmitButton } from "@/components/SubmitButton";
import { setThreadResolved } from "../actions";
import type { LessonMessage } from "@/lib/types";

interface Row extends LessonMessage {
  course: { title: string; slug: string } | null;
  lesson: { title: string } | null;
}

interface Thread {
  key: string;
  last: Row;
  learnerName: string;
  count: number;
  resolved: boolean;
}

const NONE = "00000000-0000-0000-0000-000000000000";

export default async function TutorInbox({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  await requireRole(["tutor", "admin"]);
  const { tab: tabParam } = await searchParams;
  const tab = ["waiting", "resolved", "all"].includes(tabParam ?? "") ? (tabParam as string) : "open";
  const supabase = await createClient();

  // Row level security only returns threads for courses this person teaches (admins see all).
  const { data } = await supabase
    .from("lesson_messages")
    .select("*, course:courses(title, slug), lesson:lessons(title)")
    .order("created_at", { ascending: false })
    .limit(400);
  const rows = (data ?? []) as unknown as Row[];
  const { data: stateData } = await supabase.from("thread_state").select("course_id, lesson_key, learner_id, resolved_at");
  const resolvedAt = new Map(
    ((stateData ?? []) as { course_id: string; lesson_key: string; learner_id: string; resolved_at: string }[]).map((s) => [
      `${s.course_id}|${s.lesson_key === NONE ? "" : s.lesson_key}|${s.learner_id}`,
      +new Date(s.resolved_at),
    ]),
  );

  const threads = new Map<string, Thread>();
  for (const m of rows) {
    const key = `${m.course_id}|${m.lesson_id ?? ""}|${m.learner_id}`;
    const t = threads.get(key);
    if (!t) {
      const at = resolvedAt.get(key);
      // A new message after the resolved time reopens the thread.
      threads.set(key, { key, last: m, learnerName: m.author_role === "learner" ? (m.author_name ?? "Learner") : "", count: 1, resolved: at !== undefined && at >= +new Date(m.created_at) });
    } else {
      t.count++;
      if (!t.learnerName && m.author_role === "learner") t.learnerName = m.author_name ?? "Learner";
    }
  }
  const all = [...threads.values()];
  const counts = {
    open: all.filter((t) => !t.resolved && t.last.author_role === "learner").length,
    waiting: all.filter((t) => !t.resolved && t.last.author_role !== "learner").length,
    resolved: all.filter((t) => t.resolved).length,
    all: all.length,
  };
  const shown = all.filter((t) =>
    tab === "open" ? !t.resolved && t.last.author_role === "learner"
    : tab === "waiting" ? !t.resolved && t.last.author_role !== "learner"
    : tab === "resolved" ? t.resolved
    : true,
  );
  const list = shown.sort((a, b) => {
    const aw = a.last.author_role === "learner" ? 1 : 0;
    const bw = b.last.author_role === "learner" ? 1 : 0;
    return bw - aw || +new Date(b.last.created_at) - +new Date(a.last.created_at);
  });
  const tabs = [
    { id: "open", label: "Needs reply", n: counts.open },
    { id: "waiting", label: "Waiting on learner", n: counts.waiting },
    { id: "resolved", label: "Resolved", n: counts.resolved },
    { id: "all", label: "All", n: counts.all },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-navy-900">Student questions</h1>
        <p className="mt-1 text-stone-600">
          Private conversations with learners, one thread per lesson. Mark a thread resolved when it is done; a new message from the learner opens it again.
        </p>
      </div>
      <nav aria-label="Filter conversations" className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Link
            key={t.id}
            href={t.id === "open" ? "/tutor/inbox" : `/tutor/inbox?tab=${t.id}`}
            aria-current={tab === t.id ? "page" : undefined}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium ${tab === t.id ? "bg-navy-900 text-white" : "bg-white text-stone-700 ring-1 ring-stone-300 hover:bg-orange-50"}`}
          >
            {t.label} <span className={tab === t.id ? "text-orange-300" : "text-stone-500"}>{t.n}</span>
          </Link>
        ))}
      </nav>

      {list.length === 0 ? (
        <p className="card text-sm text-stone-600">
          {counts.all === 0 ? "No messages yet. They appear here when a learner writes in a lesson chat." : "Nothing here. Try another filter."}
        </p>
      ) : (
        <>
          <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
            {list.map((t) => {
              const awaiting = t.last.author_role === "learner";
              const href = `/tutor/inbox/thread?course=${t.last.course_id}&lesson=${t.last.lesson_id ?? "none"}&learner=${t.last.learner_id}`;
              return (
                <li key={t.key} className="flex flex-wrap items-start gap-2 pr-4 hover:bg-stone-50">
                  <Link href={href} className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-3 px-4 py-3">
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 font-semibold text-stone-900">
                        {t.learnerName || "Learner"}
                        {t.resolved ? <span className="badge-muted">Resolved</span> : awaiting ? <span className="badge">Needs reply</span> : <span className="badge-muted">Waiting on learner</span>}
                      </p>
                      <p className="text-xs text-stone-500">
                        {t.last.course?.title ?? "Course"} · {t.last.lesson ? t.last.lesson.title : "Course support"}
                      </p>
                      <p className="hindi mt-1 line-clamp-2 text-sm text-stone-700">
                        <span className="font-medium">{t.last.author_role === "learner" ? "Learner" : "You / team"}:</span> {t.last.body}
                      </p>
                    </div>
                    <p className="shrink-0 text-xs text-stone-500">
                      <LocalTime iso={t.last.created_at} /> · {t.count} message{t.count === 1 ? "" : "s"}
                    </p>
                  </Link>
                  <form action={setThreadResolved} className="py-3">
                    <input type="hidden" name="course_id" value={t.last.course_id} />
                    <input type="hidden" name="lesson_id" value={t.last.lesson_id ?? ""} />
                    <input type="hidden" name="learner_id" value={t.last.learner_id} />
                    <input type="hidden" name="resolved" value={t.resolved ? "0" : "1"} />
                    <input type="hidden" name="next" value={tab === "open" ? "/tutor/inbox" : `/tutor/inbox?tab=${tab}`} />
                    <SubmitButton className="btn-secondary px-3 py-1.5 text-sm" pendingText="…">{t.resolved ? "Reopen" : "Mark resolved"}</SubmitButton>
                  </form>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
