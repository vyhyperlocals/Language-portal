import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createPublicClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { PrintButton } from "@/components/PrintButton";
import { formatHours } from "@/lib/format";
import { LEVEL_LABELS, site } from "@/config/site";
import type { Course, SyllabusItem } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Course syllabus", robots: { index: false } };

export default async function SyllabusPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!isSupabaseConfigured) notFound();
  const supabase = createPublicClient();
  const { data } = await supabase.from("courses").select("*").eq("slug", slug).eq("status", "published").maybeSingle();
  if (!data) notFound();
  const course = data as Course;

  // The syllabus opens after the short request form on the course page.
  if (!(await cookies()).get("syllabus_ok")) redirect(`/courses/${slug}#syllabus-download`);

  const { data: rows } = await supabase.from("course_syllabus").select("*").eq("course_id", course.id).order("position");
  const items = (rows ?? []) as SyllabusItem[];
  const total = items.reduce((sum, l) => sum + (l.duration_min ?? 0), 0);

  const groups: { name: string; lessons: SyllabusItem[] }[] = [];
  for (const l of items) {
    const name = l.module?.trim() || "Lessons";
    const g = groups.find((x) => x.name === name) ?? (groups.push({ name, lessons: [] }), groups[groups.length - 1]);
    g.lessons.push(l);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 print:max-w-none print:px-0 print:py-0">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href={`/courses/${slug}`} className="text-sm text-stone-600 hover:text-orange-700">← Back to the course</Link>
        <PrintButton />
      </div>

      <p className="font-display text-lg font-bold text-navy-900">{site.name}</p>
      <h1 className="mt-2 font-display text-3xl font-bold text-navy-900">{course.title}</h1>
      {course.subtitle && <p className="mt-1 text-stone-700">{course.subtitle}</p>}
      <p className="mt-3 text-sm text-stone-600">
        Level {course.level} ({LEVEL_LABELS[course.level]}) · {items.length} lessons
        {total > 0 && ` · ${formatHours(total)} of lesson material`}
        {course.certificate && " · Certificate of completion"}
      </p>

      {course.outcomes.length > 0 && (
        <section className="mt-6">
          <h2 className="font-display text-xl font-bold text-navy-900">What you will learn</h2>
          <ul className="mt-2 list-disc space-y-1 pl-6 text-stone-800">
            {course.outcomes.map((o) => <li key={o}>{o}</li>)}
          </ul>
        </section>
      )}

      <section className="mt-8">
        <h2 className="font-display text-xl font-bold text-navy-900">Syllabus</h2>
        {groups.map((g) => (
          <div key={g.name} className="mt-4 break-inside-avoid">
            <h3 className="font-semibold text-stone-900">{g.name}</h3>
            <ul className="hindi mt-1 space-y-1 text-stone-800">
              {g.lessons.map((l) => (
                <li key={l.id} className="flex justify-between gap-4 border-b border-stone-100 py-1">
                  <span>{l.title}</span>
                  {l.duration_min ? <span className="shrink-0 text-sm text-stone-500">{l.duration_min} min</span> : null}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="mt-10 rounded-xl bg-orange-50 p-5 ring-1 ring-orange-200 break-inside-avoid">
        <p className="font-semibold text-navy-900">To enrol or ask about fees</p>
        <p className="mt-1 text-stone-800">
          Call {site.phone.display} · {site.address.line}
          {site.supportEmail && ` · ${site.supportEmail}`}
        </p>
        <p className="text-sm text-stone-600">{site.url.replace(/^https?:\/\//, "")}</p>
      </section>
    </div>
  );
}
