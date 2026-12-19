"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { optional, str } from "@/lib/format";
import { LEVELS, SEGMENTS } from "@/config/site";

export async function enrollFree(formData: FormData) {
  const profile = await requireRole(["learner", "tutor", "admin"]);
  void profile;
  const courseId = str(formData, "course_id");
  const slug = str(formData, "slug");
  const supabase = await createClient();
  const { error } = await supabase.rpc("enroll_free", { p_course: courseId });
  if (error) redirect(`/courses/${encodeURIComponent(slug)}?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/learn");
  redirect(`/learn/courses/${encodeURIComponent(slug)}`);
}

export async function setLessonComplete(formData: FormData) {
  const profile = await requireRole(["learner", "tutor", "admin"]);
  const lessonId = str(formData, "lesson_id");
  const slug = str(formData, "slug");
  const done = str(formData, "done") === "true";
  const supabase = await createClient();

  if (done) {
    await supabase.from("lesson_progress").upsert({ user_id: profile.id, lesson_id: lessonId }, { onConflict: "user_id,lesson_id" });
  } else {
    await supabase.from("lesson_progress").delete().eq("user_id", profile.id).eq("lesson_id", lessonId);
  }
  revalidatePath(`/learn/courses/${slug}`, "layout");
  revalidatePath("/learn");
}

export async function updateProfile(formData: FormData) {
  const profile = await requireRole(["learner", "tutor", "admin"]);
  const segment = optional(formData, "segment");
  const level = optional(formData, "level");
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: optional(formData, "full_name"),
      segment: SEGMENTS.some((s) => s.value === segment) ? segment : null,
      level: (LEVELS as readonly string[]).includes(level ?? "") ? level : null,
      country: optional(formData, "country"),
      timezone: optional(formData, "timezone"),
      goal: optional(formData, "goal"),
    })
    .eq("id", profile.id);
  if (error) redirect(`/learn/profile?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/learn", "layout");
  redirect("/learn/profile?ok=Profile%20saved");
}
