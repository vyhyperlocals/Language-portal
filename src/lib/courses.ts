import { createPublicClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { Course } from "@/lib/types";

export interface CourseStats {
  lessons: number;
  minutes: number;
  modules: number;
  quizzes: number;
}

/** Lesson count and total minutes per published course, from the public syllabus view. Never throws. */
export async function getCourseStats(): Promise<Map<string, CourseStats>> {
  const stats = new Map<string, CourseStats>();
  if (!isSupabaseConfigured) return stats;
  try {
    const { data } = await createPublicClient().from("course_syllabus").select("course_id, duration_min, module, has_quiz");
    const modules = new Map<string, Set<string>>();
    for (const row of (data ?? []) as { course_id: string; duration_min: number | null; module: string | null; has_quiz: boolean | null }[]) {
      const s = stats.get(row.course_id) ?? { lessons: 0, minutes: 0, modules: 0, quizzes: 0 };
      s.lessons += 1;
      s.minutes += row.duration_min ?? 0;
      if (row.has_quiz) s.quizzes += 1;
      if (row.module) {
        const set = modules.get(row.course_id) ?? new Set<string>();
        set.add(row.module);
        modules.set(row.course_id, set);
        s.modules = set.size;
      }
      stats.set(row.course_id, s);
    }
  } catch {
    // The pages still render without the totals.
  }
  return stats;
}

/** The programme that the audience landing pages point to, if it is published. */
export async function getCoreCourse(slug: string): Promise<{ course: Course; stats: CourseStats } | null> {
  if (!isSupabaseConfigured) return null;
  try {
    const { data } = await createPublicClient().from("courses").select("*").eq("slug", slug).eq("status", "published").maybeSingle();
    if (!data) return null;
    const stats = (await getCourseStats()).get((data as Course).id) ?? { lessons: 0, minutes: 0, modules: 0, quizzes: 0 };
    return { course: data as Course, stats };
  } catch {
    return null;
  }
}
