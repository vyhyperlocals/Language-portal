import { after } from "next/server";
import type { createClient } from "@/lib/supabase/server";
import { notificationEmail, sendEmail, siteUrl } from "@/lib/email";

/**
 * Emails a learner (if they have an address and alerts switched on), after the response has gone out.
 * Never throws: an email problem must not break the action that triggered it.
 */
export async function emailLearner(
  supabase: Awaited<ReturnType<typeof createClient>>,
  o: { learnerId: string; subject: string; heading: string; quote?: string; buttonLabel: string; path: string },
) {
  try {
    const { data } = await supabase.from("profiles").select("email, full_name, email_notifications").eq("id", o.learnerId).maybeSingle();
    const l = data as { email: string | null; full_name: string | null; email_notifications: boolean } | null;
    if (!l?.email || !l.email_notifications) return;
    const first = l.full_name?.split(" ")[0];
    const mail = notificationEmail({
      heading: first ? `${first}, ${o.heading.charAt(0).toLowerCase()}${o.heading.slice(1)}` : o.heading,
      quote: o.quote && o.quote.length > 600 ? `${o.quote.slice(0, 600)}…` : o.quote,
      buttonLabel: o.buttonLabel,
      href: siteUrl(o.path),
    });
    const to = l.email;
    after(() => sendEmail({ to, subject: o.subject, ...mail }));
  } catch (e) {
    console.error("email skipped", e instanceof Error ? e.message : e);
  }
}
