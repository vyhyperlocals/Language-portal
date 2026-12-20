import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { LocalTime } from "@/components/LocalTime";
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
}

export default async function TutorInbox() {
  await requireRole(["tutor", "admin"]);
  const supabase = await createClient();

  // Row level security only returns threads for courses this person teaches (admins see all).
  const { data } = await supabase
    .from("lesson_messages")
    .select("*, course:courses(title, slug), lesson:lessons(title)")
    .order("created_at", { ascending: false })
    .limit(400);
  const rows = (data ?? []) as unknown as Row[];

  const threads = new Map<string, Thread>();
  for (const m of rows) {
    const key = `${m.course_id}|${m.lesson_id ?? ""}|${m.learner_id}`;
    const t = threads.get(key);
    if (!t) {
      threads.set(key, { key, last: m, learnerName: m.author_role === "learner" ? (m.author_name ?? "Learner") : "", count: 1 });
    } else {
      t.count++;
      if (!t.learnerName && m.author_role === "learner") t.learnerName = m.author_name ?? "Learner";
    }
  }
  const list = [...threads.values()].sort((a, b) => {
    const aw = a.last.author_role === "learner" ? 1 : 0;
    const bw = b.last.author_role === "learner" ? 1 : 0;
    return bw - aw || +new Date(b.last.created_at) - +new Date(a.last.created_at);
  });
  const waiting = list.filter((t) => t.last.author_role === "learner").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-navy-900">Student questions</h1>
        <p className="mt-1 text-stone-600">
          Private conversations with learners, one thread per lesson. Threads waiting for your reply come first.
        </p>
      </div>

      {list.length === 0 ? (
        <p className="card text-sm text-stone-600">No messages yet. They appear here when a learner writes in a lesson chat.</p>
      ) : (
        <>
          <p className="text-sm font-semibold text-stone-700">
            {waiting} waiting for a reply · {list.length} conversation{list.length === 1 ? "" : "s"}
          </p>
          <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
            {list.map((t) => {
              const awaiting = t.last.author_role === "learner";
              const href = `/tutor/inbox/thread?course=${t.last.course_id}&lesson=${t.last.lesson_id ?? "none"}&learner=${t.last.learner_id}`;
              return (
                <li key={t.key}>
                  <Link href={href} className="flex flex-wrap items-start justify-between gap-3 px-4 py-3 hover:bg-stone-50">
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 font-semibold text-stone-900">
                        {t.learnerName || "Learner"}
                        {awaiting && <span className="badge">Needs reply</span>}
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
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
