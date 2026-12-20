import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { siteUrl } from "@/lib/email";
import { Flash } from "@/components/Flash";
import { SubmitButton } from "@/components/SubmitButton";
import { TimezoneInput } from "@/components/TimezoneInput";
import { LEVELS, LEVEL_LABELS, SEGMENTS } from "@/config/site";
import { resetCalendarToken, updateProfile } from "../actions";

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  const profile = await requireRole(["learner", "tutor", "admin"]);
  const { error, ok } = await searchParams;

  // Every person gets one private calendar link, created the first time they open this page.
  const supabase = await createClient();
  await supabase.from("calendar_tokens").upsert({ user_id: profile.id }, { onConflict: "user_id", ignoreDuplicates: true });
  const { data: tok } = await supabase.from("calendar_tokens").select("token").eq("user_id", profile.id).maybeSingle();
  const token = (tok as { token: string } | null)?.token;
  const feed = token ? siteUrl(`/calendar/${token}.ics`) : null;

  return (
    <div className="max-w-xl">
      <h1 className="text-3xl font-bold text-stone-900">My profile</h1>
      <p className="mt-1 text-sm text-stone-600">Signed in as {profile.email}. Your time zone is used to show class times.</p>
      <div className="mt-6">
        <Flash error={error} ok={ok} />
        <form action={updateProfile} className="card space-y-4">
          <div>
            <label htmlFor="full_name" className="label">Full name</label>
            <input id="full_name" name="full_name" defaultValue={profile.full_name ?? ""} className="input" maxLength={200} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="segment" className="label">I am a</label>
              <select id="segment" name="segment" defaultValue={profile.segment ?? ""} className="input">
                <option value="">Select…</option>
                {SEGMENTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="level" className="label">My Hindi level</label>
              <select id="level" name="level" defaultValue={profile.level ?? ""} className="input">
                <option value="">Not sure yet</option>
                {LEVELS.map((l) => <option key={l} value={l}>{l} · {LEVEL_LABELS[l]}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="country" className="label">Country</label>
              <input id="country" name="country" defaultValue={profile.country ?? ""} className="input" maxLength={80} />
            </div>
            <div>
              <label htmlFor="timezone" className="label">Time zone</label>
              <TimezoneInput defaultValue={profile.timezone} />
            </div>
          </div>
          <div>
            <label htmlFor="goal" className="label">My goal with Hindi</label>
            <textarea id="goal" name="goal" rows={3} defaultValue={profile.goal ?? ""} className="input" maxLength={1000} />
          </div>
          <label className="flex items-start gap-3 text-sm text-stone-800">
            <input type="checkbox" name="email_notifications" defaultChecked={profile.email_notifications} className="mt-1" />
            <span>
              <span className="font-medium">Email me when my tutor replies</span>
              <span className="block text-stone-600">At most one email every 30 minutes per conversation.</span>
            </span>
          </label>
          <SubmitButton>Save profile</SubmitButton>
        </form>

        {feed && (
          <section id="calendar" className="card mt-6 scroll-mt-24">
            <h2 className="font-display text-xl font-bold text-navy-900">Live classes in your calendar</h2>
            <p className="mt-1 text-sm text-stone-600">
              Subscribe once and every class your tutor schedules appears in Google Calendar, Apple Calendar or Outlook, with a 15 minute reminder.
              Keep this link private: anyone who has it can see your class times and join links.
            </p>
            <label htmlFor="feed" className="label mt-4">Your private calendar link</label>
            <input id="feed" readOnly value={feed} className="input font-mono text-xs" />
            <div className="mt-3 flex flex-wrap gap-2">
              <a href={feed.replace(/^https?:/, "webcal:")} className="btn-primary">Subscribe (opens your calendar app)</a>
              <a href={`https://calendar.google.com/calendar/r?cid=${encodeURIComponent(feed.replace(/^https?:/, "webcal:"))}`} target="_blank" rel="noopener noreferrer" className="btn-secondary">Add to Google Calendar</a>
            </div>
            <form action={resetCalendarToken} className="mt-3">
              <SubmitButton className="text-sm text-stone-600 underline hover:text-stone-900" pendingText="…">Replace this link (if it was shared by mistake)</SubmitButton>
            </form>
          </section>
        )}
      </div>
    </div>
  );
}
