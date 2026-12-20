import type { Metadata } from "next";
import Link from "next/link";
import { createPublicClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { formatPrice } from "@/lib/format";
import { LEVEL_LABELS, SEGMENTS } from "@/config/site";
import type { Course } from "@/lib/types";

export const metadata: Metadata = {
  title: "Hindi courses",
  description: "Browse live, expert-led Hindi courses from beginner (A1) to upper intermediate (B2).",
};
export const dynamic = "force-dynamic";

export default async function CoursesPage() {
  let courses: Course[] = [];
  if (isSupabaseConfigured) {
    const { data } = await createPublicClient()
      .from("courses")
      .select("*")
      .eq("status", "published")
      .order("level")
      .order("created_at");
    courses = (data ?? []) as Course[];
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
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

      {courses.length === 0 ? (
        <p className="mt-10 rounded-xl border border-dashed border-stone-300 bg-white p-10 text-center text-stone-600">
          {isSupabaseConfigured
            ? "Courses are being added. Please check back soon."
            : "Connect Supabase (see README) to show the course catalog."}
        </p>
      ) : (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((c) => (
            <Link
              key={c.id}
              href={`/courses/${c.slug}`}
              className="card flex flex-col transition hover:border-orange-300 hover:shadow-md"
            >
              <div className="flex items-center gap-2">
                <span className="badge">{c.level}</span>
                <span className="text-xs text-stone-500">{LEVEL_LABELS[c.level]}</span>
              </div>
              <h2 className="mt-3 text-lg font-semibold text-stone-900">{c.title}</h2>
              <p className="mt-1 flex-1 text-sm text-stone-600">{c.subtitle}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {c.audience.map((a) => (
                  <span key={a} className="badge-muted">
                    {SEGMENTS.find((s) => s.value === a)?.label ?? a}
                  </span>
                ))}
              </div>
              <p className="mt-4 text-sm font-semibold text-orange-700">{formatPrice(c)}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
