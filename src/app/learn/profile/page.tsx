import { requireRole } from "@/lib/auth";
import { Flash } from "@/components/Flash";
import { SubmitButton } from "@/components/SubmitButton";
import { TimezoneInput } from "@/components/TimezoneInput";
import { LEVELS, LEVEL_LABELS, SEGMENTS } from "@/config/site";
import { updateProfile } from "../actions";

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  const profile = await requireRole(["learner", "tutor", "admin"]);
  const { error, ok } = await searchParams;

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
          <SubmitButton>Save profile</SubmitButton>
        </form>
      </div>
    </div>
  );
}
