"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { intOr, optional, safeUrl, str } from "@/lib/format";
import { emailLearner } from "@/lib/notify";
import { RUBRIC } from "@/config/rubric";

export async function addSession(formData: FormData) {
  await requireRole(["tutor", "admin"]);
  const cohortId = str(formData, "cohort_id");
  const back = `/tutor/cohorts/${cohortId}`;
  const startsAt = str(formData, "starts_at");
  const title = str(formData, "title");
  if (!title || !startsAt) redirect(`${back}?error=${encodeURIComponent("Title and start time are required")}`);

  const supabase = await createClient();
  const { error } = await supabase.from("live_sessions").insert({
    cohort_id: cohortId,
    title,
    starts_at: startsAt,
    duration_min: Math.max(1, intOr(formData, "duration_min", 60)),
    meeting_url: safeUrl(optional(formData, "meeting_url")),
    notes: optional(formData, "notes"),
  });
  if (error) redirect(`${back}?error=${encodeURIComponent(error.message)}`);
  revalidatePath(back);
  redirect(`${back}?ok=${encodeURIComponent("Class scheduled")}`);
}

export async function updateSession(formData: FormData) {
  await requireRole(["tutor", "admin"]);
  const cohortId = str(formData, "cohort_id");
  const back = `/tutor/cohorts/${cohortId}`;
  const supabase = await createClient();
  const { error } = await supabase
    .from("live_sessions")
    .update({
      meeting_url: safeUrl(optional(formData, "meeting_url")),
      recording_url: safeUrl(optional(formData, "recording_url")),
      notes: optional(formData, "notes"),
    })
    .eq("id", str(formData, "session_id"));
  if (error) redirect(`${back}?error=${encodeURIComponent(error.message)}`);
  revalidatePath(back);
  redirect(`${back}?ok=${encodeURIComponent("Class updated")}`);
}

export async function deleteSession(formData: FormData) {
  await requireRole(["tutor", "admin"]);
  const cohortId = str(formData, "cohort_id");
  const supabase = await createClient();
  await supabase.from("live_sessions").delete().eq("id", str(formData, "session_id"));
  revalidatePath(`/tutor/cohorts/${cohortId}`);
  redirect(`/tutor/cohorts/${cohortId}?ok=${encodeURIComponent("Class deleted")}`);
}


// ---------- speaking feedback ----------
export async function reviewSpeaking(formData: FormData) {
  const profile = await requireRole(["tutor", "admin"]);
  const id = str(formData, "id");
  const back = `/tutor/speaking/${id}`;
  const rubric: Record<string, number> = {};
  for (const c of RUBRIC) {
    const v = Number.parseInt(str(formData, `score_${c.key}`), 10);
    if (Number.isInteger(v) && v >= 1 && v <= 5) rubric[c.key] = v;
  }
  if (Object.keys(rubric).length < RUBRIC.length) redirect(`${back}?error=${encodeURIComponent("Please score all five criteria")}`);
  const feedback = optional(formData, "feedback")?.slice(0, 4000) ?? null;

  const supabase = await createClient();
  const { data: row, error } = await supabase
    .from("speaking_submissions")
    .update({ status: "reviewed", rubric, feedback, reviewed_by: profile.id, reviewed_at: new Date().toISOString() })
    .eq("id", id)
    .select("learner_id, lesson_id, course:courses(slug, title), lesson:lessons(title)")
    .maybeSingle();
  if (error || !row) redirect(`${back}?error=${encodeURIComponent("Feedback could not be saved")}`);
  const r = row as unknown as { learner_id: string; lesson_id: string; course: { slug: string; title: string } | null; lesson: { title: string } | null };

  await emailLearner(supabase, {
    learnerId: r.learner_id,
    subject: `Feedback on your speaking task · ${r.course?.title ?? ""}`.trim(),
    heading: `your tutor has reviewed your speaking task${r.lesson ? ` “${r.lesson.title}”` : ""}`,
    quote: feedback ?? undefined,
    buttonLabel: "See your feedback",
    path: `/learn/courses/${r.course?.slug}/lessons/${r.lesson_id}#speaking`,
  });
  revalidatePath("/tutor/speaking");
  redirect(`/tutor/speaking?ok=${encodeURIComponent("Feedback sent")}`);
}

// ---------- resolved threads ----------
export async function setThreadResolved(formData: FormData) {
  const profile = await requireRole(["tutor", "admin"]);
  const course = str(formData, "course_id");
  const lessonKey = optional(formData, "lesson_id") ?? "00000000-0000-0000-0000-000000000000";
  const learner = str(formData, "learner_id");
  const supabase = await createClient();
  await supabase.from("thread_state").delete().eq("course_id", course).eq("lesson_key", lessonKey).eq("learner_id", learner);
  if (str(formData, "resolved") === "1") {
    await supabase.from("thread_state").insert({ course_id: course, lesson_key: lessonKey, learner_id: learner, resolved_by: profile.id });
  }
  const next = str(formData, "next");
  revalidatePath("/tutor/inbox");
  redirect(/^\/tutor\//.test(next) && !next.includes("//") ? next : "/tutor/inbox");
}

// ---------- quick-reply templates ----------
export async function saveTemplate(formData: FormData) {
  const profile = await requireRole(["tutor", "admin"]);
  const title = str(formData, "title").slice(0, 80);
  const body = str(formData, "body").slice(0, 2000);
  if (!title || !body) redirect(`/tutor/templates?error=${encodeURIComponent("A title and a message are both needed")}`);
  const shared = formData.get("shared") === "on" && profile.role === "admin";
  const supabase = await createClient();
  const { error } = await supabase.from("reply_templates").insert({ owner_id: shared ? null : profile.id, title, body });
  if (error) redirect(`/tutor/templates?error=${encodeURIComponent("The reply could not be saved")}`);
  revalidatePath("/tutor/templates");
  redirect(`/tutor/templates?ok=${encodeURIComponent("Saved")}`);
}

export async function deleteTemplate(formData: FormData) {
  await requireRole(["tutor", "admin"]);
  const supabase = await createClient();
  await supabase.from("reply_templates").delete().eq("id", str(formData, "id"));
  revalidatePath("/tutor/templates");
  redirect(`/tutor/templates?ok=${encodeURIComponent("Deleted")}`);
}
