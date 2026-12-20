import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getProfile } from "@/lib/auth";
import { formatDate, formatHours, formatPrice } from "@/lib/format";
import { LEVEL_LABELS, SEGMENTS, site } from "@/config/site";
import { getExpertsByProfileIds } from "@/lib/experts";
import { ExpertAvatar } from "@/components/ExpertAvatar";
import { Flash } from "@/components/Flash";
import { Icon } from "@/components/Icon";
import { RichText } from "@/components/RichText";
import { SyllabusAccordion } from "@/components/SyllabusAccordion";
import { requestSyllabus } from "@/app/(site)/courses/actions";
import { SubmitButton } from "@/components/SubmitButton";
import { enrollFree } from "@/app/learn/actions";
import type { Cohort, Course, ExpertProfile, SyllabusItem } from "@/lib/types";
import { Reveal } from "@/components/motion/Reveal";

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

export default async function CoursePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { slug } = await params;
  const { error } = await searchParams;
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
  const totalMinutes = syllabus.reduce((sum, l) => sum + (l.duration_min ?? 0), 0);
  const hasSyllabusAccess = Boolean((await cookies()).get("syllabus_ok"));
  const hasLivePackage = Boolean(course.live_sessions_included || course.live_package_note);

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
          <Flash error={error} />
          {course.description && (
            <div className="mt-6">
              <RichText text={course.description} size="base" />
            </div>
          )}

          {course.outcomes.length > 0 && (
            <section className="mt-10" aria-labelledby="outcomes-heading">
            <Reveal>
              <h2 id="outcomes-heading" className="font-display text-2xl font-bold text-navy-900">What you will learn</h2>
              <ul className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                {course.outcomes.map((o) => (
                  <li key={o} className="flex gap-3 text-stone-800">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy-900 text-orange-300">
                      <Icon name="check" className="h-3.5 w-3.5" />
                    </span>
                    {o}
                  </li>
                ))}
              </ul>
            </Reveal>
            </section>
          )}

          {experts.length > 0 && (
            <section className="mt-10">
              <h2 className="font-display text-2xl font-bold text-navy-900">Your expert {experts.length > 1 ? "tutors" : "tutor"}</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {experts.map((e) => (
                  <li key={e.id}>
                    <Link
                      href={`/experts/${e.slug}`}
                      data-spotlight
                      className="card card-lift flex items-center gap-4"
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

          {hasLivePackage && (
            <section className="mt-10 rounded-2xl bg-orange-50 p-6 ring-1 ring-orange-200" aria-labelledby="live-heading">
              <h2 id="live-heading" className="font-display text-2xl font-bold text-navy-900">Live tutoring package</h2>
              {course.live_sessions_included ? (
                <p className="mt-2 text-lg text-stone-800">
                  Includes <strong>{course.live_sessions_included}</strong> live session{course.live_sessions_included === 1 ? "" : "s"} with your tutor
                  {course.live_session_minutes ? `, ${course.live_session_minutes} minutes each` : ""}.
                </p>
              ) : null}
              {course.live_package_note && <p className="mt-2 whitespace-pre-line text-stone-700">{course.live_package_note}</p>}
            </section>
          )}

          <section className="mt-10" aria-labelledby="syllabus-heading">
          <Reveal>
            <h2 id="syllabus-heading" className="font-display text-2xl font-bold text-navy-900">Syllabus</h2>
            {syllabus.length === 0 ? (
              <p className="mt-3 text-sm text-stone-600">The syllabus will be published soon.</p>
            ) : (
              <SyllabusAccordion items={syllabus} />
            )}
          </Reveal>
          </section>

          {syllabus.length > 0 && (
            <section id="syllabus-download" className="mt-8 scroll-mt-24 rounded-2xl border border-stone-200 bg-white p-6">
              <h2 className="font-display text-xl font-bold text-navy-900">Download the syllabus</h2>
              {hasSyllabusAccess ? (
                <>
                  <p className="mt-1 text-sm text-stone-600">Open the printable syllabus, then print it or save it as a PDF.</p>
                  <Link href={`/courses/${course.slug}/syllabus`} className="btn-primary mt-4">Open the syllabus</Link>
                </>
              ) : (
                <form action={requestSyllabus} className="mt-3 grid gap-3 sm:grid-cols-2">
                  <p className="text-sm text-stone-600 sm:col-span-2">
                    Tell us where to reach you and the syllabus opens straight away. You can print it or save it as a PDF. We use your details only to contact you about classes.
                  </p>
                  <input type="hidden" name="slug" value={course.slug} />
                  <div>
                    <label htmlFor="sy-name" className="label">Full name</label>
                    <input id="sy-name" name="full_name" required maxLength={200} autoComplete="name" className="input" />
                  </div>
                  <div>
                    <label htmlFor="sy-email" className="label">Email</label>
                    <input id="sy-email" name="email" type="email" required maxLength={320} autoComplete="email" className="input" />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="sy-segment" className="label">I am a (optional)</label>
                    <select id="sy-segment" name="segment" className="input" defaultValue="">
                      <option value="">Select…</option>
                      {SEGMENTS.map((sg) => (
                        <option key={sg.value} value={sg.value}>{sg.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="sy-website">Website</label>
                    <input id="sy-website" name="website" tabIndex={-1} autoComplete="off" />
                  </div>
                  <div className="sm:col-span-2">
                    <SubmitButton pendingText="Opening…" className="btn-primary">Get the syllabus</SubmitButton>
                  </div>
                </form>
              )}
            </section>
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

          <div className="card mt-4">
            <h2 className="font-semibold text-stone-900">At a glance</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-stone-600">Level</dt>
                <dd className="font-medium text-stone-900">{course.level} · {LEVEL_LABELS[course.level]}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-stone-600">Lessons</dt>
                <dd className="font-medium text-stone-900">{syllabus.length}</dd>
              </div>
              {totalMinutes > 0 && (
                <div className="flex justify-between gap-4">
                  <dt className="text-stone-600">Lesson material</dt>
                  <dd className="font-medium text-stone-900">{formatHours(totalMinutes)}</dd>
                </div>
              )}
              {course.live_sessions_included ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-stone-600">Live sessions</dt>
                  <dd className="font-medium text-stone-900">{course.live_sessions_included} included</dd>
                </div>
              ) : null}
              <div className="flex justify-between gap-4">
                <dt className="text-stone-600">Tutor chat</dt>
                <dd className="font-medium text-stone-900">Private, per lesson</dd>
              </div>
              {course.certificate && (
                <div className="flex justify-between gap-4">
                  <dt className="text-stone-600">Certificate</dt>
                  <dd className="font-medium text-stone-900">Of completion</dd>
                </div>
              )}
            </dl>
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
