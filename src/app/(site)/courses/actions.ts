"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createPublicClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { optional, str } from "@/lib/format";

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Saves the visitor as a lead, then opens the printable syllabus (the visitor can save it as a PDF). */
export async function requestSyllabus(formData: FormData) {
  const slug = str(formData, "slug");
  if (!SLUG.test(slug)) redirect("/courses");
  const back = `/courses/${slug}`;
  const fail = (message: string): never => redirect(`${back}?error=${encodeURIComponent(message)}#syllabus-download`);

  // Honeypot: real people never fill this hidden field.
  if (str(formData, "website") === "") {
    const full_name = str(formData, "full_name");
    const email = str(formData, "email");
    if (!full_name || !email.includes("@")) fail("Please enter your name and a valid email address.");
    if (!isSupabaseConfigured) fail("This form is not connected yet. Please try again later.");

    const { error } = await createPublicClient()
      .from("leads")
      .insert({
        kind: "contact",
        full_name,
        email,
        segment: optional(formData, "segment"),
        interest: `Syllabus download: ${slug}`.slice(0, 200),
        message: "Requested the course syllabus.",
      });
    if (error) fail("Sorry, something went wrong. Please try again.");
  }

  (await cookies()).set("syllabus_ok", "1", { path: "/", maxAge: 60 * 60 * 24 * 30, sameSite: "lax", httpOnly: true, secure: true });
  redirect(`${back}/syllabus`);
}
