"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { intOr, optional, safeUrl, str } from "@/lib/format";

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
