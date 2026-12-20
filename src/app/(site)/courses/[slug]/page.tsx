import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getProfile } from "@/lib/auth";
import { formatDate, formatPrice } from "@/lib/format";
import { LEVEL_LABELS, site } from "@/config/site";
import { getExpertsByProfileIds } from "@/lib/experts";
import { ExpertAvatar } from "@/components/ExpertAvatar";
import { SubmitButton } from "@/components/SubmitButton";
import { enrollFree } from "@/app/learn/actions";
import type { Cohort, Course, ExpertProfile, SyllabusItem } from "@/lib/types";

export const dynamic = "force-dynamic";

async function load(slug: string) {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data: course } = await supabase.from("courses").select("*").eq("slug", slug).eq("status", "published").maybeSingle();
  if (!course) return null;
  const [{ data: syllabus }, { data: cohorts }] = await Promise.all([
    supabase.from("course_syllabus").select("*").eq("course_id", course.id).order("position"),
    supabase.from("cohorts").select("*").eq("course_id", course.id).eq("status", "open").order("starts_on"),
  ]);
  const openCohorts = (cohorts ?? []) as Cohort[];
  const tutorIds = [...new Set(openCohorts.map((c) => c.tutor_id).filter((id): id is string => Boolean(id)))];
  const experts: ExpertProfile[] = await getExpertsByProfileIds(tutorIds);
  return {
    supabase,
    course: course as Course,
    syllabus: (syllabus ?? []) as SyllabusItem[],
    cohorts: openCohorts,
    experts,
  };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const data = await load(slug);
  if (!data) return { title: "Course" };
  return { title: data.course.title, description: data.course.subtitle ?? undefined };
}

export default async function CoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await load(slug);
  if (!data) notFound();
  const { supabase, course, syllabus, cohorts, experts } = data;

  const profile = await getProfile();
  let enrolled = false;
  if (profile) {
    const { data: row } = await supabase
      .from("enrollments")
      .select("id")
      .eq("user_id", profile.id)
      .eq("course_id", course.id)
      .in("status", ["active", "completed"])
      .maybeSingle();
    enrolled = Boolean(row);
  }
  const isFree = !course.price_on_request && course.price_inr === 0 && course.price_usd === 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <Link href="/courses" className="text-sm text-stone-600 hover:text-orange-700">
        ← All courses
      </Link>
      <div className="mt-4 grid gap-10 lg:grid-cols-[1fr_340px]">
        <div>
          <div className="flex items-center gap-2">
            <span className="badge">{course.level}</span>
            <span className="text-sm text-stone-500">{LEVEL_LABELS[course.level]}</span>
          </div>
          <h1 className="mt-3 font-display text-4xl font-bold text-navy-900">{course.title}</h1>
          {course.subtitle && <p className="mt-2 text-lg text-stone-600">{course.subtitle}</p>}
          {course.description && <p className="mt-6 whitespace-pre-line text-stone-700">{course.description}</p>}

          {experts.length > 0 && (
            <section className="mt-10">
              <h2 className="font-display text-2xl font-bold text-navy-900">Your expert {experts.length > 1 ? "tutors" : "tutor"}</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {experts.map((e) => (
                  <li key={e.id}>
                    <Link
                      href={`/experts/${e.slug}`}
                      className="card flex items-center gap-4 transition hover:border-orange-300 hover:shadow-md"
                    >
                      <ExpertAvatar name={e.full_name} url={e.photo_url} size="md" />
                      <span className="min-w-0">
                        <span className="block font-semibold text-stone-900">{e.full_name}</span>
                        {e.headline && <span className="block text-sm text-stone-600">{e.headline}</span>}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <h2 className="mt-10 font-display text-2xl font-bold text-navy-900">Syllabus</h2>
          {syllabus.length === 0 ? (
            <p className="mt-3 text-sm text-stone-600">The syllabus will be published soon.</p>
          ) : (
            <ol className="mt-4 divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
              {syllabus.map((l, i) => (
                <li key={l.id} className="flex items-center gap-3 px-4 py-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-stone-100 text-xs font-semibold text-stone-700">
                    {i + 1}
                  </span>
                  <span className="hindi flex-1 text-sm text-stone-900">{l.title}</span>
                  {l.is_preview && <span className="badge">Free preview</span>}
                  {l.has_quiz && <span className="badge-muted">Quiz</span>}
                  {l.has_audio && <span className="badge-muted">Audio</span>}
                  {l.has_video && <span className="badge-muted">Video</span>}
                  <span className="badge-muted capitalize">{l.kind}</span>
                  {l.duration_min && <span className="hidden text-xs text-stone-500 sm:inline">{l.duration_min} min</span>}
                </li>
              ))}
            </ol>
          )}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card">
            <p className="text-3xl font-extrabold text-stone-900">{formatPrice(course)}</p>
            {enrolled ? (
              <Link href={`/learn/courses/${course.slug}`} className="btn-primary mt-4 w-full">
                Go to course
              </Link>
            ) : isFree ? (
              profile ? (
                <form action={enrollFree} className="mt-4">
                  <input type="hidden" name="course_id" value={course.id} />
                  <input type="hidden" name="slug" value={course.slug} />
                  <SubmitButton pendingText="Enrolling…" className="btn-primary w-full">
                    Start for free
                  </SubmitButton>
                </form>
              ) : (
                <Link href={`/login?next=/courses/${course.slug}`} className="btn-primary mt-4 w-full">
                  Log in to start for free
                </Link>
              )
            ) : (
              <>
                <Link href={`/demo?course=${course.slug}`} className="btn-primary mt-4 w-full">
                  Request a seat
                </Link>
                <p className="mt-2 text-xs text-stone-500">
                  {course.price_on_request
                    ? "Fees are shared on request. Request a seat or call us and we will get back to you."
                    : "Online payment is coming soon. Request a seat and we will contact you to enrol you."}
                </p>
                {course.price_on_request && (
                  <a href={site.phone.href} className="btn-gold mt-3 w-full">
                    Call {site.phone.display}
                  </a>
                )}
              </>
            )}
          </div>

          {cohorts.length > 0 && (
            <div className="card mt-4">
              <h2 className="font-semibold text-stone-900">Upcoming cohorts</h2>
              <ul className="mt-3 space-y-3 text-sm">
                {cohorts.map((c) => (
                  <li key={c.id}>
                    <p className="font-medium text-stone-900">{c.title}</p>
                    <p className="text-stone-600">Starts {formatDate(c.starts_on)}</p>
                    {c.schedule_note && <p className="text-stone-600">{c.schedule_note}</p>}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
