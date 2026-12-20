import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { Flash } from "@/components/Flash";
import { SupportThread } from "@/components/SupportThread";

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
  const [{ data: courseRow }, { data: lessonRow }, { data: first }] = await Promise.all([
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
  ]);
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
      </div>
      <Flash error={error} />
      <SupportThread
        courseId={course}
        lessonId={lessonId}
        learnerId={learner}
        viewer={profile}
        redirectTo={back}
        heading="Conversation"
      />
    </div>
  );
}
