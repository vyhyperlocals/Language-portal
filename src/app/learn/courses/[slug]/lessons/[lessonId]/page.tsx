import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { isDirectVideo, safeUrl, toEmbedUrl } from "@/lib/format";
import { parseVocab } from "@/lib/vocab";
import { SpeedPlayer } from "@/components/SpeedPlayer";
import { Flashcards } from "@/components/Flashcards";
import { LessonNotes } from "@/components/LessonNotes";
import { SpeakingSection } from "@/components/SpeakingSection";
import { SubmitButton } from "@/components/SubmitButton";
import { Flash } from "@/components/Flash";
import { RichText } from "@/components/RichText";
import { QuizPlayer } from "@/components/QuizPlayer";
import { SupportThread } from "@/components/SupportThread";
import { Icon } from "@/components/Icon";
import { setLessonComplete } from "@/app/learn/actions";
import type { Lesson, QuizQuestion } from "@/lib/types";

export default async function LessonPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; lessonId: string }>;
  searchParams: Promise<{ ask?: string; error?: string }>;
}) {
  const { slug, lessonId } = await params;
  const { ask, error } = await searchParams;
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

  const [{ data: prog }, { data: quizData }, { data: noteRow }] = await Promise.all([
    supabase.from("lesson_progress").select("lesson_id").eq("user_id", profile.id).eq("lesson_id", lesson.id).maybeSingle(),
    supabase.from("quiz_questions").select("*").eq("lesson_id", lesson.id).order("position"),
    supabase.from("lesson_notes").select("body").eq("user_id", profile.id).eq("lesson_id", lesson.id).maybeSingle(),
  ]);
  const vocab = parseVocab(lesson.content);
  const exportBase = `/learn/export/vocab?course=${encodeURIComponent(course.slug)}&lesson=${lesson.id}`;
  const done = Boolean(prog);
  const questions = (quizData ?? []) as QuizQuestion[];
  const here = `/learn/courses/${course.slug}/lessons/${lesson.id}`;

  const videoUrl = toEmbedUrl(lesson.video_url);
  const audioUrl = safeUrl(lesson.audio_url);
  const resources = Array.isArray(lesson.resources) ? lesson.resources : [];

  return (
    <article className="space-y-8">
      <div>
        <Link href={`/learn/courses/${course.slug}`} className="text-sm text-stone-600 hover:text-orange-700">
          ← {course.title}
        </Link>
        <p className="mt-3 text-sm text-stone-500">
          Lesson {index + 1} of {lessons.length} · <span className="capitalize">{lesson.kind}</span>
          {lesson.duration_min ? ` · ${lesson.duration_min} min` : ""}
        </p>
        <h1 className="hindi mt-1 font-display text-3xl font-bold text-navy-900">{lesson.title}</h1>
      </div>

      <Flash error={error} />

      {videoUrl && (
        isDirectVideo(videoUrl) ? (
          <div className="overflow-hidden rounded-xl bg-black">
            <SpeedPlayer kind="video" src={videoUrl} title={lesson.title} className="aspect-video bg-black object-contain" />
          </div>
        ) : (
          <div className="aspect-video overflow-hidden rounded-xl bg-black">
            <iframe
              src={videoUrl}
              title={lesson.title}
              className="h-full w-full"
              allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          </div>
        )
      )}

      {audioUrl && (
        <div className="card">
          <p className="flex items-center gap-2 text-sm font-semibold text-navy-900">
            <Icon name="mic" className="h-4 w-4 text-orange-700" />
            Listen to your tutor
          </p>
          <div className="mt-2"><SpeedPlayer kind="audio" src={audioUrl} title={lesson.title} /></div>
        </div>
      )}

      {lesson.content && (
        <div className="card">
          <RichText text={lesson.content} />
        </div>
      )}

      {vocab.length > 0 && (
        <Flashcards items={vocab} csvHref={`${exportBase}&format=csv`} ankiHref={`${exportBase}&format=anki`} />
      )}

      {lesson.transcript && (
        <details className="card group">
          <summary className="cursor-pointer list-none font-semibold text-navy-900 marker:hidden">
            <span className="flex items-center justify-between gap-3">
              Transcript
              <span className="text-orange-700 transition group-open:rotate-45" aria-hidden="true">+</span>
            </span>
          </summary>
          <p className="hindi mt-3 whitespace-pre-line text-lg leading-8 text-stone-800">{lesson.transcript}</p>
        </details>
      )}

      {resources.length > 0 && (
        <section aria-labelledby="resources-heading" className="card">
          <h2 id="resources-heading" className="font-display text-xl font-bold text-navy-900">Downloads and links</h2>
          <ul className="mt-3 space-y-2">
            {resources.map((r) => (
              <li key={r.url}>
                <a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-medium text-orange-700 hover:underline">
                  <Icon name="arrow" className="h-4 w-4" />
                  {r.title}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {questions.length > 0 && <QuizPlayer questions={questions} askBase={here} />}

      {(lesson.kind === "speaking" || profile.role === "learner") && (
        <SpeakingSection
          courseId={course.id}
          lessonId={lesson.id}
          learnerId={profile.id}
          redirectTo={here}
          canRecord={lesson.kind === "speaking"}
        />
      )}

      <LessonNotes lessonId={lesson.id} initial={(noteRow as { body: string } | null)?.body ?? ""} />

      <SupportThread
        courseId={course.id}
        lessonId={lesson.id}
        learnerId={profile.id}
        viewer={profile}
        redirectTo={here}
        prefill={ask?.slice(0, 1000)}
        heading={lesson.kind === "speaking" ? "Share your work with your tutor" : "Ask your tutor"}
      />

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
