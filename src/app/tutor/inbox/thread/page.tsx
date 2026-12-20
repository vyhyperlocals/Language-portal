import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { Flash } from "@/components/Flash";
import { SupportThread } from "@/components/SupportThread";
import { SubmitButton } from "@/components/SubmitButton";
import { setThreadResolved } from "../../actions";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function ThreadPage({
  searchParams,
}: {
  searchParams: Promise<{ course?: string; lesson?: string; learner?: string; error?: string }>;
}) {
  const profile = await requireRole(["tutor", "admin"]);
  const { course, lesson, learner, error } = await searchParams;
  if (!course || !learner || !UUID.test(course) || !UUID.test(learner)) notFound();
  const lessonId = lesson && UUID.test(lesson) ? lesson : null;

  const supabase = await createClient();
  const [{ data: courseRow }, { data: lessonRow }, { data: first }, { data: stateRow }, { data: lastMsg }] = await Promise.all([
    supabase.from("courses").select("title, slug").eq("id", course).maybeSingle(),
    lessonId ? supabase.from("lessons").select("title").eq("id", lessonId).maybeSingle() : Promise.resolve({ data: null }),
    supabase
      .from("lesson_messages")
      .select("author_name")
      .eq("course_id", course)
      .eq("learner_id", learner)
      .eq("author_role", "learner")
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("thread_state")
      .select("resolved_at")
      .eq("course_id", course)
      .eq("lesson_key", lessonId ?? "00000000-0000-0000-0000-000000000000")
      .eq("learner_id", learner)
      .maybeSingle(),
    (lessonId
      ? supabase.from("lesson_messages").select("created_at").eq("course_id", course).eq("learner_id", learner).eq("lesson_id", lessonId)
      : supabase.from("lesson_messages").select("created_at").eq("course_id", course).eq("learner_id", learner).is("lesson_id", null)
    )
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);
  const resolved =
    Boolean(stateRow) &&
    +new Date((stateRow as { resolved_at: string }).resolved_at) >= +new Date((lastMsg as { created_at: string } | null)?.created_at ?? 0);
  const name = (first as { author_name: string | null } | null)?.author_name ?? "Learner";
  const back = `/tutor/inbox/thread?course=${course}&lesson=${lessonId ?? "none"}&learner=${learner}`;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/tutor/inbox" className="text-sm text-stone-600 hover:text-orange-700">← All questions</Link>
        <h1 className="mt-2 font-display text-3xl font-bold text-navy-900">{name}</h1>
        <p className="text-sm text-stone-600">
          {(courseRow as { title: string } | null)?.title ?? "Course"} ·{" "}
          {lessonId ? ((lessonRow as { title: string } | null)?.title ?? "Lesson") : "Course support"}
        </p>
        <form action={setThreadResolved} className="mt-3 flex items-center gap-3">
          <input type="hidden" name="course_id" value={course} />
          <input type="hidden" name="lesson_id" value={lessonId ?? ""} />
          <input type="hidden" name="learner_id" value={learner} />
          <input type="hidden" name="resolved" value={resolved ? "0" : "1"} />
          <input type="hidden" name="next" value={back} />
          {resolved && <span className="badge-muted">Resolved</span>}
          <SubmitButton className="btn-secondary px-3 py-1.5 text-sm" pendingText="…">{resolved ? "Reopen conversation" : "Mark resolved"}</SubmitButton>
        </form>
      </div>
      <Flash error={error} />
      <SupportThread
        courseId={course}
        lessonId={lessonId}
        learnerId={learner}
        viewer={profile}
        redirectTo={back}
        heading="Conversation"
        learnerName={name}
      />
    </div>
  );
}
