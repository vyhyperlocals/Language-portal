"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { intOr, optional, parseResources, safeUrl, str } from "@/lib/format";
import { LEVELS, SEGMENTS } from "@/config/site";
import { STAGES } from "@/config/leads";
import { notificationEmail, siteUrl, trySendEmail } from "@/lib/email";

const optInt = (fd: FormData, key: string): number | null => {
  const v = str(fd, key);
  if (v === "") return null;
  const n = Number.parseInt(v, 10);
  return Number.isFinite(n) && n >= 0 ? n : null;
};

const go = (path: string, key: "ok" | "error", msg: string): never =>
  redirect(`${path}?${key}=${encodeURIComponent(msg)}`);

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

// ---------- users ----------
export async function setUserRole(formData: FormData) {
  const admin = await requireRole(["admin"]);
  const userId = str(formData, "user_id");
  const role = str(formData, "role");
  if (!["learner", "tutor", "admin"].includes(role)) go("/admin/users", "error", "Invalid role");
  if (userId === admin.id) go("/admin/users", "error", "You cannot change your own role");
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({ role }).eq("id", userId);
  if (error) go("/admin/users", "error", error.message);
  revalidatePath("/admin/users");
  go("/admin/users", "ok", "Role updated");
}

// ---------- courses ----------
export async function createCourse(formData: FormData) {
  await requireRole(["admin"]);
  const title = str(formData, "title");
  const slug = slugify(str(formData, "slug") || title);
  const level = str(formData, "level");
  if (!title || !slug || !(LEVELS as readonly string[]).includes(level)) go("/admin/courses", "error", "Title and level are required");
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("courses")
    .insert({ title, slug, level, status: "draft" })
    .select("id")
    .single();
  if (error) go("/admin/courses", "error", error.message.includes("duplicate") ? "That slug is already used" : error.message);
  revalidatePath("/admin/courses");
  redirect(`/admin/courses/${data!.id}?ok=${encodeURIComponent("Course created. Add details and lessons, then publish.")}`);
}

export async function updateCourse(formData: FormData) {
  await requireRole(["admin"]);
  const id = str(formData, "id");
  const back = `/admin/courses/${id}`;
  const level = str(formData, "level");
  const audience = SEGMENTS.map((s) => s.value as string).filter((v) => formData.getAll("audience").includes(v));
  const supabase = await createClient();
  const { error } = await supabase
    .from("courses")
    .update({
      title: str(formData, "title"),
      slug: slugify(str(formData, "slug")),
      subtitle: optional(formData, "subtitle"),
      description: optional(formData, "description"),
      level: (LEVELS as readonly string[]).includes(level) ? level : "A1",
      audience,
      price_inr: Math.max(0, intOr(formData, "price_inr", 0)),
      price_usd: Math.max(0, intOr(formData, "price_usd", 0)),
      price_on_request: formData.get("price_on_request") === "on",
      outcomes: str(formData, "outcomes")
        .split(/\r?\n/)
        .map((o) => o.trim().slice(0, 200))
        .filter(Boolean)
        .slice(0, 12),
      certificate: formData.get("certificate") === "on",
      live_sessions_included: optInt(formData, "live_sessions_included"),
      live_session_minutes: optInt(formData, "live_session_minutes") || null,
      live_package_note: optional(formData, "live_package_note"),
      status: str(formData, "status") === "published" ? "published" : "draft",
    })
    .eq("id", id);
  if (error) go(back, "error", error.message);
  revalidatePath("/admin/courses");
  revalidatePath("/courses");
  go(back, "ok", "Course saved");
}

export async function deleteCourse(formData: FormData) {
  await requireRole(["admin"]);
  const supabase = await createClient();
  const { error } = await supabase.from("courses").delete().eq("id", str(formData, "id"));
  if (error) go("/admin/courses", "error", error.message);
  revalidatePath("/admin/courses");
  go("/admin/courses", "ok", "Course deleted");
}

// ---------- experts ----------
const splitList = (value: string, separator: RegExp) =>
  value
    .split(separator)
    .map((v) => v.trim().slice(0, 160))
    .filter(Boolean)
    .slice(0, 12);

export async function createExpert(formData: FormData) {
  await requireRole(["admin"]);
  const full_name = str(formData, "full_name");
  const slug = slugify(str(formData, "slug") || full_name);
  if (!full_name || !slug) go("/admin/experts", "error", "Name is required");
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("expert_profiles")
    .insert({ full_name, slug, is_published: false })
    .select("id")
    .single();
  if (error) go("/admin/experts", "error", error.message.includes("duplicate") ? "That slug is already used" : error.message);
  revalidatePath("/admin/experts");
  redirect(`/admin/experts/${data!.id}?ok=${encodeURIComponent("Expert created. Add details, then publish.")}`);
}

export async function updateExpert(formData: FormData) {
  await requireRole(["admin"]);
  const id = str(formData, "id");
  const back = `/admin/experts/${id}`;
  const full_name = str(formData, "full_name");
  const slug = slugify(str(formData, "slug") || full_name);
  if (!full_name || !slug) go(back, "error", "Name and slug are required");

  const photoInput = optional(formData, "photo_url");
  const photo_url = safeUrl(photoInput);
  if (photoInput && !photo_url) go(back, "error", "The photo link must start with https://");

  const experience = intOr(formData, "experience_years", -1);
  const supabase = await createClient();
  const { error } = await supabase
    .from("expert_profiles")
    .update({
      full_name,
      slug,
      headline: optional(formData, "headline"),
      bio: optional(formData, "bio"),
      credentials: splitList(str(formData, "credentials"), /\r?\n/),
      specialties: splitList(str(formData, "specialties"), /[,\n]/),
      languages: splitList(str(formData, "languages"), /[,\n]/),
      experience_years: experience >= 0 && experience <= 80 ? experience : null,
      photo_url,
      profile_id: optional(formData, "profile_id"),
      position: Math.max(0, intOr(formData, "position", 0)),
      is_published: str(formData, "status") === "published",
    })
    .eq("id", id);
  if (error) {
    const message = error.message.includes("duplicate")
      ? error.message.includes("profile_id")
        ? "That tutor account is already linked to another expert"
        : "That slug is already used"
      : error.message;
    go(back, "error", message);
  }
  revalidatePath("/admin/experts");
  revalidatePath("/experts");
  revalidatePath("/");
  go(back, "ok", "Expert saved");
}

export async function deleteExpert(formData: FormData) {
  await requireRole(["admin"]);
  const supabase = await createClient();
  const { error } = await supabase.from("expert_profiles").delete().eq("id", str(formData, "id"));
  if (error) go("/admin/experts", "error", error.message);
  revalidatePath("/admin/experts");
  revalidatePath("/experts");
  revalidatePath("/");
  go("/admin/experts", "ok", "Expert deleted");
}

// ---------- lessons ----------
function lessonFields(formData: FormData) {
  const kind = str(formData, "kind");
  return {
    title: str(formData, "title"),
    kind: ["video", "reading", "quiz", "speaking"].includes(kind) ? kind : "reading",
    content: optional(formData, "content"),
    module: optional(formData, "module"),
    video_url: safeUrl(optional(formData, "video_url")),
    audio_url: safeUrl(optional(formData, "audio_url")),
    transcript: optional(formData, "transcript"),
    resources: parseResources(str(formData, "resources")),
    duration_min: intOr(formData, "duration_min", 0) || null,
    is_preview: formData.get("is_preview") === "on",
  };
}

export async function addLesson(formData: FormData) {
  await requireRole(["admin"]);
  const courseId = str(formData, "course_id");
  const back = `/admin/courses/${courseId}`;
  const fields = lessonFields(formData);
  if (!fields.title) go(back, "error", "Lesson title is required");
  const supabase = await createClient();
  const { data: last } = await supabase
    .from("lessons")
    .select("position")
    .eq("course_id", courseId)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { error } = await supabase.from("lessons").insert({ ...fields, course_id: courseId, position: (last?.position ?? 0) + 1 });
  if (error) go(back, "error", error.message);
  revalidatePath(back);
  go(back, "ok", "Lesson added");
}

export async function updateLesson(formData: FormData) {
  await requireRole(["admin"]);
  const back = `/admin/courses/${str(formData, "course_id")}`;
  const supabase = await createClient();
  const { error } = await supabase
    .from("lessons")
    .update({ ...lessonFields(formData), position: Math.max(0, intOr(formData, "position", 0)) })
    .eq("id", str(formData, "id"));
  if (error) go(back, "error", error.message);
  revalidatePath(back);
  go(back, "ok", "Lesson saved");
}

export async function deleteLesson(formData: FormData) {
  await requireRole(["admin"]);
  const back = `/admin/courses/${str(formData, "course_id")}`;
  const supabase = await createClient();
  const { error } = await supabase.from("lessons").delete().eq("id", str(formData, "id"));
  if (error) go(back, "error", error.message);
  revalidatePath(back);
  go(back, "ok", "Lesson deleted");
}

// ---------- quiz questions ----------
export async function addQuizQuestion(formData: FormData) {
  await requireRole(["admin"]);
  const courseId = str(formData, "course_id");
  const lessonId = str(formData, "lesson_id");
  const back = `/admin/courses/${courseId}`;
  const prompt = str(formData, "prompt");
  const options = str(formData, "options")
    .split(/\r?\n/)
    .map((o) => o.trim())
    .filter(Boolean);
  const correct = intOr(formData, "correct", 0) - 1;
  if (!prompt) go(back, "error", "The question is required");
  if (options.length < 2 || options.length > 6) go(back, "error", "Give between 2 and 6 answer options, one per line");
  if (correct < 0 || correct >= options.length) go(back, "error", "The correct answer number must match one of the options");

  const supabase = await createClient();
  const { data: last } = await supabase
    .from("quiz_questions")
    .select("position")
    .eq("lesson_id", lessonId)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { error } = await supabase.from("quiz_questions").insert({
    lesson_id: lessonId,
    position: (last?.position ?? 0) + 1,
    prompt,
    options,
    correct_index: correct,
    explanation: optional(formData, "explanation"),
    follow_up: optional(formData, "follow_up"),
  });
  if (error) go(back, "error", error.message);
  revalidatePath(back);
  go(back, "ok", "Question added");
}

export async function deleteQuizQuestion(formData: FormData) {
  await requireRole(["admin"]);
  const back = `/admin/courses/${str(formData, "course_id")}`;
  const supabase = await createClient();
  const { error } = await supabase.from("quiz_questions").delete().eq("id", str(formData, "id"));
  if (error) go(back, "error", error.message);
  revalidatePath(back);
  go(back, "ok", "Question deleted");
}

// ---------- cohorts ----------
export async function createCohort(formData: FormData) {
  await requireRole(["admin"]);
  const courseId = str(formData, "course_id");
  const title = str(formData, "title");
  if (!courseId || !title) go("/admin/cohorts", "error", "Course and title are required");
  const supabase = await createClient();
  const { error } = await supabase.from("cohorts").insert({
    course_id: courseId,
    title,
    tutor_id: optional(formData, "tutor_id"),
    starts_on: optional(formData, "starts_on"),
    ends_on: optional(formData, "ends_on"),
    capacity: Math.max(1, intOr(formData, "capacity", 12)),
    schedule_note: optional(formData, "schedule_note"),
    status: "open",
  });
  if (error) go("/admin/cohorts", "error", error.message);
  revalidatePath("/admin/cohorts");
  go("/admin/cohorts", "ok", "Cohort created");
}

export async function updateCohort(formData: FormData) {
  await requireRole(["admin"]);
  const status = str(formData, "status");
  const supabase = await createClient();
  const { error } = await supabase
    .from("cohorts")
    .update({
      tutor_id: optional(formData, "tutor_id"),
      status: ["open", "running", "completed", "cancelled"].includes(status) ? status : "open",
      schedule_note: optional(formData, "schedule_note"),
      starts_on: optional(formData, "starts_on"),
    })
    .eq("id", str(formData, "id"));
  if (error) go("/admin/cohorts", "error", error.message);
  revalidatePath("/admin/cohorts");
  go("/admin/cohorts", "ok", "Cohort updated");
}

// ---------- enrollments ----------
export async function enrollUser(formData: FormData) {
  await requireRole(["admin"]);
  const email = str(formData, "email").toLowerCase();
  const courseId = str(formData, "course_id");
  const supabase = await createClient();
  const { data: user } = await supabase.from("profiles").select("id").ilike("email", email).maybeSingle();
  if (!user) go("/admin/enrollments", "error", "No user with that email. They must sign in with Google once first.");
  const { error } = await supabase.from("enrollments").upsert(
    {
      user_id: user!.id,
      course_id: courseId,
      cohort_id: optional(formData, "cohort_id"),
      status: "active",
      source: "admin",
    },
    { onConflict: "user_id,course_id" },
  );
  if (error) go("/admin/enrollments", "error", error.message);
  revalidatePath("/admin/enrollments");
  go("/admin/enrollments", "ok", "Learner enrolled");
}

export async function setEnrollmentStatus(formData: FormData) {
  await requireRole(["admin"]);
  const status = str(formData, "status");
  const supabase = await createClient();
  const { error } = await supabase
    .from("enrollments")
    .update({ status: ["active", "completed", "cancelled"].includes(status) ? status : "active" })
    .eq("id", str(formData, "id"));
  if (error) go("/admin/enrollments", "error", error.message);
  revalidatePath("/admin/enrollments");
  go("/admin/enrollments", "ok", "Enrollment updated");
}

// ---------- leads ----------
export async function setLeadStatus(formData: FormData) {
  await requireRole(["admin"]);
  const status = str(formData, "status");
  const id = str(formData, "id");
  const next = str(formData, "next");
  const back = /^\/admin\/leads/.test(next) && !next.includes("//") ? next : "/admin/leads";
  if (!STAGES.some((s) => s.value === status)) go(back.split("?")[0], "error", "Unknown stage");
  const supabase = await createClient();
  const { error } = await supabase.from("leads").update({ status }).eq("id", id);
  if (error) go(back.split("?")[0], "error", error.message);
  revalidatePath("/admin/leads", "layout");
  redirect(back.includes("?") ? back : `${back}?ok=${encodeURIComponent("Moved")}`);
}

export async function saveLeadFollowUp(formData: FormData) {
  await requireRole(["admin"]);
  const id = str(formData, "id");
  const raw = str(formData, "follow_up_on");
  const date = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : null;
  const supabase = await createClient();
  const { error } = await supabase.from("leads").update({ follow_up_on: date }).eq("id", id);
  if (error) go(`/admin/leads/${id}`, "error", error.message);
  revalidatePath("/admin/leads", "layout");
  go(`/admin/leads/${id}`, "ok", date ? "Follow-up date saved" : "Follow-up date cleared");
}

export async function addLeadNote(formData: FormData) {
  const admin = await requireRole(["admin"]);
  const id = str(formData, "id");
  const body = str(formData, "body").slice(0, 2000);
  if (!body) go(`/admin/leads/${id}`, "error", "Write a note first");
  const supabase = await createClient();
  const { error } = await supabase.from("lead_notes").insert({ lead_id: id, author_id: admin.id, author_name: admin.full_name ?? admin.email, body });
  if (error) go(`/admin/leads/${id}`, "error", "The note could not be saved");
  revalidatePath(`/admin/leads/${id}`);
  go(`/admin/leads/${id}`, "ok", "Note added");
}

export async function deleteLeadNote(formData: FormData) {
  await requireRole(["admin"]);
  const id = str(formData, "lead_id");
  const supabase = await createClient();
  await supabase.from("lead_notes").delete().eq("id", str(formData, "id"));
  revalidatePath(`/admin/leads/${id}`);
  go(`/admin/leads/${id}`, "ok", "Note deleted");
}

// ---------- site text ----------
const lines = (v: string, n: number, max: number) =>
  v.split(/\r?\n/).map((x) => x.trim().slice(0, max)).filter(Boolean).slice(0, n);

export async function saveHomeContent(formData: FormData) {
  const admin = await requireRole(["admin"]);
  const f = (k: string, max: number) => str(formData, k).slice(0, max);
  const hero = {
    eyebrow: f("eyebrow", 40),
    word: f("word", 24),
    subtitle: f("subtitle", 80),
    ribbonLine1: f("ribbonLine1", 80),
    ribbonLine2: f("ribbonLine2", 80),
    pillTitle: f("pillTitle", 120),
    pillSub: f("pillSub", 60),
    primaryCta: f("primaryCta", 60),
    points: lines(str(formData, "points"), 4, 100),
    quote: lines(str(formData, "quote"), 3, 60),
    cardCaption: f("cardCaption", 120),
  };
  let faqs: { q: string; a: string }[] = [];
  try {
    const parsed = JSON.parse(str(formData, "faqs") || "[]");
    if (Array.isArray(parsed)) {
      faqs = parsed
        .filter((x) => x && typeof x.q === "string" && typeof x.a === "string" && x.q.trim() && x.a.trim())
        .map((x) => ({ q: x.q.trim().slice(0, 200), a: x.a.trim().slice(0, 2000) }))
        .slice(0, 30);
    }
  } catch {
    go("/admin/content", "error", "The FAQ list could not be read. Please try again.");
  }
  if (faqs.length === 0) go("/admin/content", "error", "Keep at least one question, or use Reset to restore the built-in FAQ");
  const supabase = await createClient();
  const { error } = await supabase.from("site_content").upsert(
    [
      { key: "hero", value: hero, updated_by: admin.id, updated_at: new Date().toISOString() },
      { key: "faqs", value: faqs, updated_by: admin.id, updated_at: new Date().toISOString() },
    ],
    { onConflict: "key" },
  );
  if (error) go("/admin/content", "error", "Could not save. Please try again.");
  revalidatePath("/");
  go("/admin/content", "ok", "Saved. The home page now shows your text.");
}

export async function resetHomeContent() {
  await requireRole(["admin"]);
  const supabase = await createClient();
  await supabase.from("site_content").delete().in("key", ["hero", "faqs"]);
  revalidatePath("/");
  go("/admin/content", "ok", "Restored the built-in home page text");
}

// ---------- media ----------
export async function deleteMedia(formData: FormData) {
  await requireRole(["admin"]);
  const path = str(formData, "path");
  if (!path || path.includes("..")) go("/admin/media", "error", "Invalid file");
  const supabase = await createClient();
  const { error } = await supabase.storage.from("course-media").remove([path]);
  if (error) go("/admin/media", "error", "Could not delete the file");
  revalidatePath("/admin/media");
  go("/admin/media", "ok", "File deleted. Lessons that still link to it will show a broken file.");
}

// ---------- email check ----------
export async function sendTestEmail() {
  const admin = await requireRole(["admin"]);
  if (!admin.email) go("/admin/email", "error", "Your account has no email address");
  const mail = notificationEmail({
    heading: "This is a test email",
    quote: "If you can read this, learner emails are working.",
    buttonLabel: "Open the site",
    href: siteUrl("/"),
  });
  const res = await trySendEmail({ to: admin.email!, subject: "Test email · Hindi Universe Live", ...mail });
  if (res.ok) go("/admin/email", "ok", `Sent through ${res.route}. Check your inbox (and spam) for it.`);
  go("/admin/email", "error", `Could not send: ${res.error ?? "unknown error"}`);
}
