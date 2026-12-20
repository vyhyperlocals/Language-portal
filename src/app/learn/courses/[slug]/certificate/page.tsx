import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { PrintButton } from "@/components/PrintButton";
import { BrandMark } from "@/components/BrandMark";
import { site } from "@/config/site";
import type { Course } from "@/lib/types";

export const dynamic = "force-dynamic";

/** A printable certificate of completion. Only available once every lesson is complete, and only if the course offers one. */
export default async function CertificatePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const profile = await requireRole(["learner", "tutor", "admin"]);
  const supabase = await createClient();

  const { data } = await supabase.from("courses").select("*").eq("slug", slug).maybeSingle();
  if (!data) notFound();
  const course = data as Course;
  const back = `/learn/courses/${course.slug}`;
  if (!course.certificate) redirect(back);

  const { data: enrollment } = await supabase
    .from("enrollments")
    .select("id")
    .eq("user_id", profile.id)
    .eq("course_id", course.id)
    .in("status", ["active", "completed"])
    .maybeSingle();
  if (!enrollment) redirect(back);

  const [{ data: lessons }, { data: progress }] = await Promise.all([
    supabase.from("lessons").select("id").eq("course_id", course.id),
    supabase.from("lesson_progress").select("lesson_id, completed_at").eq("user_id", profile.id),
  ]);
  const ids = new Set((lessons ?? []).map((l: { id: string }) => l.id));
  const mine = ((progress ?? []) as { lesson_id: string; completed_at: string }[]).filter((p) => ids.has(p.lesson_id));
  if (ids.size === 0 || mine.length < ids.size) redirect(back);

  const finished = new Date(Math.max(...mine.map((p) => +new Date(p.completed_at))));
  const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(finished);
  const name = profile.full_name ?? profile.email ?? "Learner";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <a href={back} className="text-sm text-stone-600 hover:text-orange-700">← Back to the course</a>
        <PrintButton>Print or save as PDF</PrintButton>
      </div>

      <div className="mx-auto max-w-3xl rounded-2xl border-4 border-double border-orange-400 bg-white px-8 py-12 text-center shadow-sm print:shadow-none">
        <div className="flex justify-center"><BrandMark className="h-14 w-14 text-3xl" /></div>
        <p className="mt-3 font-display text-lg font-bold tracking-wide text-navy-900">{site.name}</p>
        <p className="mt-8 text-xs font-semibold uppercase tracking-[0.3em] text-orange-700">Certificate of completion</p>
        <p className="mt-6 text-stone-600">This certifies that</p>
        <p className="mt-2 font-display text-4xl font-bold text-navy-900">{name}</p>
        <p className="mt-6 text-stone-600">has completed every lesson of</p>
        <p className="mt-2 font-display text-2xl font-bold text-navy-900">{course.title}</p>
        <p className="mt-1 text-sm text-stone-600">Level {course.level}</p>
        <p className="mt-8 text-stone-700">Completed on {date}</p>
        <p className="mt-10 text-xs text-stone-500">{site.address.line} · {site.phone.display} · {site.url.replace(/^https?:\/\//, "")}</p>
      </div>
    </div>
  );
}
