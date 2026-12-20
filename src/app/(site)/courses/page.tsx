import type { Metadata } from "next";
import Link from "next/link";
import { createPublicClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { formatHours, formatPrice } from "@/lib/format";
import { getCourseStats } from "@/lib/courses";
import { LEVELS, LEVEL_LABELS, SEGMENTS } from "@/config/site";
import type { Course } from "@/lib/types";
import { Reveal } from "@/components/motion/Reveal";
import { DevanagariField } from "@/components/canvas/DevanagariField";

export const metadata: Metadata = {
  title: "Hindi courses",
  description: "Browse live, expert-led Hindi courses from beginner (A1) to upper intermediate (B2).",
};
export const dynamic = "force-dynamic";

function chipHref(level: string | undefined, audience: string | undefined) {
  const q = new URLSearchParams();
  if (level) q.set("level", level);
  if (audience) q.set("audience", audience);
  const s = q.toString();
  return s ? `/courses?${s}` : "/courses";
}

export default async function CoursesPage({ searchParams }: { searchParams: Promise<{ level?: string; audience?: string }> }) {
  const params = await searchParams;
  const level = (LEVELS as readonly string[]).includes(params.level ?? "") ? params.level : undefined;
  const audience = SEGMENTS.some((s) => s.value === params.audience) ? params.audience : undefined;

  let courses: Course[] = [];
  const stats = await getCourseStats();
  if (isSupabaseConfigured) {
    let query = createPublicClient().from("courses").select("*").eq("status", "published");
    if (level) query = query.eq("level", level);
    if (audience) query = query.contains("audience", [audience]);
    const { data } = await query.order("level").order("created_at");
    courses = (data ?? []) as Course[];
  }

  const chip = (active: boolean) =>
    `rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
      active ? "bg-navy-900 text-white" : "bg-white text-stone-700 ring-1 ring-stone-300 hover:bg-orange-50"
    }`;

  return (
    <>
    <section className="hero-bg relative overflow-hidden border-b border-orange-200">
      <DevanagariField variant="light" density={0.7} />
      <div className="relative mx-auto max-w-6xl px-4 py-12">
      <p className="eyebrow">Courses</p>
      <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-navy-900 sm:text-5xl">Hindi courses, taught live by experts</h1>
      <p className="section-lead">
        From your first words to confident conversation. Not sure where to start?{" "}
        <Link href="/demo" className="font-medium text-orange-700 underline">
          Book a free demo class
        </Link>{" "}
        or{" "}
        <Link href="/experts" className="font-medium text-orange-700 underline">
          meet the experts
        </Link>
        .
      </p>
      </div>
    </section>
    <div className="mx-auto max-w-6xl px-4 pb-12 pt-8">
      <div className="space-y-3" aria-label="Filter courses">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-sm font-semibold text-stone-700">Level</span>
          <Link href={chipHref(undefined, audience)} className={chip(!level)} aria-current={!level ? "true" : undefined}>All</Link>
          {LEVELS.map((l) => (
            <Link key={l} href={chipHref(l, audience)} className={chip(level === l)} aria-current={level === l ? "true" : undefined}>
              {l} · {LEVEL_LABELS[l]}
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-sm font-semibold text-stone-700">For</span>
          <Link href={chipHref(level, undefined)} className={chip(!audience)} aria-current={!audience ? "true" : undefined}>Everyone</Link>
          {SEGMENTS.filter((s) => s.value !== "other").map((s) => (
            <Link key={s.value} href={chipHref(level, s.value)} className={chip(audience === s.value)} aria-current={audience === s.value ? "true" : undefined}>
              {s.label}
            </Link>
          ))}
        </div>
      </div>

      {courses.length === 0 ? (
        <p className="mt-10 rounded-xl border border-dashed border-stone-300 bg-white p-10 text-center text-stone-600">
          {!isSupabaseConfigured
            ? "Connect Supabase (see README) to show the course catalog."
            : level || audience
              ? "No courses match these filters yet. "
              : "Courses are being added. Please check back soon."}
          {(level || audience) && (
            <Link href="/courses" className="font-medium text-orange-700 underline">Show all courses</Link>
          )}
        </p>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((c, idx) => {
            const st = stats.get(c.id);
            return (
              <Reveal key={c.id} delay={(idx % 3) * 80} className="h-full">
              <Link
                href={`/courses/${c.slug}`}
                data-spotlight
                className="card card-lift flex h-full flex-col"
              >
                <div className="flex items-center gap-2">
                  <span className="badge">{c.level}</span>
                  <span className="text-xs text-stone-500">{LEVEL_LABELS[c.level]}</span>
                </div>
                <h2 className="mt-3 font-display text-lg font-bold text-navy-900">{c.title}</h2>
                <p className="mt-1 flex-1 text-sm text-stone-600">{c.subtitle}</p>
                {st && st.lessons > 0 && (
                  <p className="mt-3 text-sm font-medium text-stone-700">
                    {st.lessons} lessons{st.minutes > 0 && ` · ${formatHours(st.minutes)}`}
                    {c.live_sessions_included ? ` · ${c.live_sessions_included} live sessions` : ""}
                  </p>
                )}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {c.audience.map((a) => (
                    <span key={a} className="badge-muted">
                      {SEGMENTS.find((s) => s.value === a)?.label ?? a}
                    </span>
                  ))}
                </div>
                <p className="mt-4 text-sm font-semibold text-orange-700">{formatPrice(c)}</p>
              </Link>
              </Reveal>
            );
          })}
        </div>
      )}
    </div>
    </>
  );
}
