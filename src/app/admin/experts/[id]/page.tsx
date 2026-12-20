import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Flash } from "@/components/Flash";
import { SubmitButton } from "@/components/SubmitButton";
import { deleteExpert, updateExpert } from "../../actions";
import type { ExpertProfile, Profile } from "@/lib/types";

export default async function EditExpertPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; ok?: string }>;
}) {
  const { id } = await params;
  const { error, ok } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from("expert_profiles").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const expert = data as ExpertProfile;
  const { data: tutorData } = await supabase.from("profiles").select("id, full_name, email").eq("role", "tutor").order("full_name");
  const tutors = (tutorData ?? []) as Pick<Profile, "id" | "full_name" | "email">[];

  return (
    <div className="space-y-8">
      <div>
        <Link href="/admin/experts" className="text-sm text-stone-600 hover:text-orange-700">← All experts</Link>
        <h1 className="mt-2 text-3xl font-bold text-stone-900">{expert.full_name}</h1>
        <p className="text-sm text-stone-600">
          {expert.is_published ? (
            <>Published. <Link href={`/experts/${expert.slug}`} className="font-semibold text-orange-700 underline">View public page</Link></>
          ) : "Draft: not visible to the public."}
        </p>
      </div>
      <Flash error={error} ok={ok} />

      <form action={updateExpert} className="card grid gap-4 sm:grid-cols-2">
        <input type="hidden" name="id" value={expert.id} />
        <div>
          <label htmlFor="full_name" className="label">Full name</label>
          <input id="full_name" name="full_name" required maxLength={120} defaultValue={expert.full_name} className="input" />
        </div>
        <div>
          <label htmlFor="slug" className="label">URL slug</label>
          <input id="slug" name="slug" required defaultValue={expert.slug} className="input" pattern="[a-z0-9]+(-[a-z0-9]+)*" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="headline" className="label">Headline (one line, up to 160 characters)</label>
          <input id="headline" name="headline" maxLength={160} defaultValue={expert.headline ?? ""} className="input" placeholder="For example: Hindi tutor for professionals and diplomats" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="bio" className="label">About</label>
          <textarea id="bio" name="bio" rows={6} maxLength={4000} defaultValue={expert.bio ?? ""} className="input" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="credentials" className="label">Background and credentials (one per line, shown as a checklist)</label>
          <textarea id="credentials" name="credentials" rows={4} defaultValue={expert.credentials.join("\n")} className="input" />
          <p className="mt-1 text-xs text-stone-500">Only add what is true and can be verified. Visitors see this on the public page.</p>
        </div>
        <div>
          <label htmlFor="specialties" className="label">Teaches best (comma separated)</label>
          <input id="specialties" name="specialties" defaultValue={expert.specialties.join(", ")} className="input" placeholder="Pronunciation, Business Hindi" />
        </div>
        <div>
          <label htmlFor="languages" className="label">Teaches in (comma separated)</label>
          <input id="languages" name="languages" defaultValue={expert.languages.join(", ")} className="input" placeholder="English, Hindi" />
        </div>
        <div>
          <label htmlFor="experience_years" className="label">Years of experience</label>
          <input id="experience_years" name="experience_years" type="number" min={0} max={80} defaultValue={expert.experience_years ?? ""} className="input" />
        </div>
        <div>
          <label htmlFor="photo_url" className="label">Photo link (https://…)</label>
          <input id="photo_url" name="photo_url" type="url" defaultValue={expert.photo_url ?? ""} className="input" />
        </div>
        <div>
          <label htmlFor="profile_id" className="label">Linked tutor account (optional)</label>
          <select id="profile_id" name="profile_id" defaultValue={expert.profile_id ?? ""} className="input">
            <option value="">Not linked</option>
            {tutors.map((t) => (
              <option key={t.id} value={t.id}>{t.full_name ?? t.email}</option>
            ))}
          </select>
          <p className="mt-1 text-xs text-stone-500">Linking shows this expert&apos;s open cohorts and tutor name on course pages.</p>
        </div>
        <div>
          <label htmlFor="position" className="label">Order (lowest first)</label>
          <input id="position" name="position" type="number" min={0} defaultValue={expert.position} className="input" />
        </div>
        <div>
          <label htmlFor="status" className="label">Status</label>
          <select id="status" name="status" defaultValue={expert.is_published ? "published" : "draft"} className="input">
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </div>
        <div className="flex items-end"><SubmitButton>Save expert</SubmitButton></div>
      </form>

      <section className="rounded-xl border border-red-200 bg-red-50 p-5">
        <h2 className="font-semibold text-red-900">Danger zone</h2>
        <p className="mt-1 text-sm text-red-800">Deleting removes this public profile. The tutor&apos;s login account is not affected.</p>
        <form action={deleteExpert} className="mt-3">
          <input type="hidden" name="id" value={expert.id} />
          <SubmitButton className="btn-danger" pendingText="Deleting…">Delete this expert</SubmitButton>
        </form>
      </section>
    </div>
  );
}
