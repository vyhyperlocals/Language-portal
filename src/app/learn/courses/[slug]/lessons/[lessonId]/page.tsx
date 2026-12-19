import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { safeUrl } from "@/lib/format";
import { SubmitButton } from "@/components/SubmitButton";
import { setLessonComplete } from "@/app/learn/actions";
import type { Lesson } from "@/lib/types";

export default async function LessonPage({ params }: { params: Promise<{ slug: string; lessonId: string }> }) {
  const { slug, lessonId } = await params;
  const profile = await requireRole(["learner", "tutor", "admin"]);
  const supabase = await createClient();

  const { data: course } = await supabase.from("courses").select("id, title, slug").eq("slug", slug).maybeSingle();
  if (!course) notFound();

  // Row level security only returns lessons this person may read.
  const { data: all } = await supabase
    .from("lessons")
    .select("*")
    .eq("course_id", course.id)
    .order("position");
  const lessons = (all ?? []) as Lesson[];
  const index = lessons.findIndex((l) => l.id === lessonId);
  if (index === -1) notFound();
  const lesson = lessons[index];
  const prev = lessons[index - 1];
  const next = lessons[index + 1];

  const { data: prog } = await supabase
    .from("lesson_progress")
    .select("lesson_id")
    .eq("user_id", profile.id)
    .eq("lesson_id", lesson.id)
    .maybeSingle();
  const done = Boolean(prog);
  const video = safeUrl(lesson.video_url);

  return (
    <article className="space-y-6">
      <div>
        <Link href={`/learn/courses/${course.slug}`} className="text-sm text-stone-600 hover:text-orange-700">
          ← {course.title}
        </Link>
        <p className="mt-3 text-sm text-stone-500">Lesson {index + 1} of {lessons.length} · <span className="capitalize">{lesson.kind}</span></p>
        <h1 className="hindi mt-1 text-3xl font-bold text-stone-900">{lesson.title}</h1>
      </div>

      {video && (
        <div className="aspect-video overflow-hidden rounded-xl bg-black">
          <iframe
            src={video}
            title={lesson.title}
            className="h-full w-full"
            allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}

      {lesson.content && (
        <div className="hindi card whitespace-pre-wrap text-lg leading-8 text-stone-900">{lesson.content}</div>
      )}

      {lesson.kind === "speaking" && (
        <p className="rounded-lg bg-orange-50 p-4 text-sm text-orange-900 ring-1 ring-orange-200">
          Record your answer on your phone and share it with your tutor. In-app recording and tutor feedback are coming soon.
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 pt-6">
        <form action={setLessonComplete}>
          <input type="hidden" name="lesson_id" value={lesson.id} />
          <input type="hidden" name="slug" value={course.slug} />
          <input type="hidden" name="done" value={done ? "false" : "true"} />
          <SubmitButton className={done ? "btn-secondary" : "btn-primary"} pendingText="Saving…">
            {done ? "✓ Completed (undo)" : "Mark as complete"}
          </SubmitButton>
        </form>
        <div className="flex gap-2">
          {prev && <Link href={`/learn/courses/${course.slug}/lessons/${prev.id}`} className="btn-secondary">← Previous</Link>}
          {next && <Link href={`/learn/courses/${course.slug}/lessons/${next.id}`} className="btn-primary">Next lesson →</Link>}
        </div>
      </div>
    </article>
  );
}
