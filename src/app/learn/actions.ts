"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { notificationEmail, sendEmail, siteUrl } from "@/lib/email";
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
      email_notifications: formData.get("email_notifications") === "on",
    })
    .eq("id", profile.id);
  if (error) redirect(`/learn/profile?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/learn", "layout");
  redirect("/learn/profile?ok=Profile%20saved");
}

/** Posts a message in a support thread. Row level security checks enrolment and teaching rights again. */
export async function sendSupportMessage(formData: FormData) {
  const profile = await requireRole(["learner", "tutor", "admin"]);
  const redirectTo = str(formData, "redirect_to");
  // Only return to a page inside the learner or tutor areas.
  const back = /^\/(learn|tutor)\//.test(redirectTo) && !redirectTo.includes("//") ? redirectTo : "/learn";
  const body = str(formData, "body");
  if (!body) redirect(`${back}${back.includes("?") ? "&" : "?"}error=${encodeURIComponent("Please write a message")}#support`);

  const supabase = await createClient();
  const { error } = await supabase.from("lesson_messages").insert({
    course_id: str(formData, "course_id"),
    lesson_id: optional(formData, "lesson_id"),
    learner_id: str(formData, "learner_id"),
    author_id: profile.id,
    author_name: profile.full_name ?? profile.email,
    author_role: profile.role,
    body: body.slice(0, 4000),
  });
  if (error) redirect(`${back}${back.includes("?") ? "&" : "?"}error=${encodeURIComponent("Your message could not be sent. Please try again.")}#support`);

  // When staff reply, email the learner (at most once every 30 minutes per conversation).
  const learnerId = str(formData, "learner_id");
  if (profile.role !== "learner" && learnerId !== profile.id) {
    await queueReplyEmail(supabase, {
      learnerId,
      courseId: str(formData, "course_id"),
      lessonId: optional(formData, "lesson_id"),
      body,
    });
  }
  revalidatePath(back.split("?")[0]);
  redirect(`${back.split("#")[0].replace(/([?&])(ask|error|ok)=[^&]*&?/g, "$1").replace(/[?&]$/, "")}#support`);
}


/** Looks up everything needed for the reply email, then sends it after the response has gone out. */
async function queueReplyEmail(
  supabase: Awaited<ReturnType<typeof createClient>>,
  m: { learnerId: string; courseId: string; lessonId: string | null; body: string },
) {
  try {
    const since = new Date(Date.now() - 30 * 60 * 1000).toISOString();
    let recent = supabase
      .from("lesson_messages")
      .select("id", { count: "exact", head: true })
      .eq("course_id", m.courseId)
      .eq("learner_id", m.learnerId)
      .neq("author_role", "learner")
      .gte("created_at", since);
    recent = m.lessonId ? recent.eq("lesson_id", m.lessonId) : recent.is("lesson_id", null);
    const [{ count }, { data: learner }, { data: course }, lessonRes] = await Promise.all([
      recent,
      supabase.from("profiles").select("email, full_name, email_notifications").eq("id", m.learnerId).maybeSingle(),
      supabase.from("courses").select("slug, title").eq("id", m.courseId).maybeSingle(),
      m.lessonId ? supabase.from("lessons").select("title").eq("id", m.lessonId).maybeSingle() : Promise.resolve({ data: null }),
    ]);
    if ((count ?? 0) > 1) return; // already emailed about this conversation recently
    const l = learner as { email: string | null; full_name: string | null; email_notifications: boolean } | null;
    const c = course as { slug: string; title: string } | null;
    if (!l?.email || !l.email_notifications || !c) return;
    const lessonTitle = (lessonRes.data as { title: string } | null)?.title;
    const href = siteUrl(`/learn/courses/${c.slug}${m.lessonId ? `/lessons/${m.lessonId}` : ""}#support`);
    const first = l.full_name?.split(" ")[0];
    const mail = notificationEmail({
      heading: `${first ? `${first}, your` : "Your"} tutor replied${lessonTitle ? ` in “${lessonTitle}”` : ""}`,
      quote: m.body.length > 600 ? `${m.body.slice(0, 600)}…` : m.body,
      buttonLabel: "Read and reply",
      href,
    });
    const to = l.email;
    after(() => sendEmail({ to, subject: `Your tutor replied · ${c.title}`, ...mail }));
  } catch (e) {
    console.error("reply email skipped", e instanceof Error ? e.message : e);
  }
}

// ---------- notes, notifications, calendar ----------
export async function saveNote(lessonId: string, body: string): Promise<{ ok: boolean }> {
  const profile = await requireRole(["learner", "tutor", "admin"]);
  const supabase = await createClient();
  const { error } = await supabase
    .from("lesson_notes")
    .upsert({ user_id: profile.id, lesson_id: lessonId, body: body.slice(0, 20000), updated_at: new Date().toISOString() }, { onConflict: "user_id,lesson_id" });
  return { ok: !error };
}

export async function markNotificationsRead(formData: FormData) {
  const profile = await requireRole(["learner", "tutor", "admin"]);
  const supabase = await createClient();
  const id = str(formData, "id");
  let q = supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("user_id", profile.id).is("read_at", null);
  if (id) q = q.eq("id", id);
  await q;
  revalidatePath("/learn", "layout");
  revalidatePath("/tutor", "layout");
  const next = str(formData, "next");
  redirect(/^\/(learn|tutor|admin)(\/|$)/.test(next) && !next.includes("//") ? next : "/learn/notifications");
}

export async function resetCalendarToken() {
  const profile = await requireRole(["learner", "tutor", "admin"]);
  const supabase = await createClient();
  await supabase.from("calendar_tokens").upsert({ user_id: profile.id, token: crypto.randomUUID() }, { onConflict: "user_id" });
  revalidatePath("/learn/profile");
  redirect("/learn/profile?ok=" + encodeURIComponent("Calendar link replaced. Subscribe again with the new link."));
}
