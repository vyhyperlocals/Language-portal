import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createPublicClient } from "@/lib/supabase/server";
import { getExpertBySlug } from "@/lib/experts";
import { formatDate } from "@/lib/format";
import { LEVEL_LABELS } from "@/config/site";
import { ExpertAvatar } from "@/components/ExpertAvatar";
import { Icon } from "@/components/Icon";

export const dynamic = "force-dynamic";

interface OpenCohort {
  id: string;
  title: string;
  starts_on: string | null;
  schedule_note: string | null;
  courses: { slug: string; title: string; level: string } | null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const expert = await getExpertBySlug(slug);
  if (!expert) return { title: "Expert" };
  return {
    title: `${expert.full_name}, Hindi expert`,
    description: expert.headline ?? `Learn Hindi live with ${expert.full_name}.`,
  };
}

async function getOpenCohorts(profileId: string | null): Promise<OpenCohort[]> {
  if (!profileId) return [];
  try {
    const { data } = await createPublicClient()
      .from("cohorts")
      .select("id, title, starts_on, schedule_note, courses(slug, title, level)")
      .eq("tutor_id", profileId)
      .eq("status", "open")
      .order("starts_on");
    return (data ?? []) as unknown as OpenCohort[];
  } catch {
    return [];
  }
}

export default async function ExpertPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const expert = await getExpertBySlug(slug);
  if (!expert) notFound();
  const cohorts = await getOpenCohorts(expert.profile_id);
  const firstName = expert.full_name.replace(/^(dr|prof|mr|mrs|ms)\.?\s+/i, "").split(/\s+/)[0];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <Link href="/experts" className="text-sm text-stone-600 hover:text-orange-700">
        ← All experts
      </Link>

      <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center">
        <ExpertAvatar name={expert.full_name} url={expert.photo_url} size="xl" />
        <div>
          <h1 className="font-display text-4xl font-bold tracking-tight text-navy-900">{expert.full_name}</h1>
          {expert.headline && <p className="mt-2 max-w-2xl text-lg text-stone-600">{expert.headline}</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            {expert.experience_years != null && expert.experience_years > 0 && (
              <span className="badge">{expert.experience_years} years of experience</span>
            )}
            {expert.languages.length > 0 && (
              <span className="badge-muted">Teaches in {expert.languages.join(", ")}</span>
            )}
          </div>
          <Link
            href={`/demo?expert=${encodeURIComponent(expert.full_name)}`}
            className="btn-primary mt-5 lg:hidden"
          >
            Book a free demo with {firstName}
          </Link>
        </div>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_340px]">
        <div className="space-y-10">
          {expert.bio && (
            <section>
              <h2 className="font-display text-2xl font-bold text-navy-900">About {firstName}</h2>
              <p className="mt-3 whitespace-pre-line leading-relaxed text-stone-700">{expert.bio}</p>
            </section>
          )}
          {expert.credentials.length > 0 && (
            <section>
              <h2 className="font-display text-2xl font-bold text-navy-900">Background and credentials</h2>
              <ul className="mt-4 space-y-3">
                {expert.credentials.map((c) => (
                  <li key={c} className="flex gap-3 text-stone-800">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-800">
                      <Icon name="check" className="h-3.5 w-3.5" />
                    </span>
                    {c}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {expert.specialties.length > 0 && (
            <section>
              <h2 className="font-display text-2xl font-bold text-navy-900">Teaches best</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {expert.specialties.map((s) => (
                  <span key={s} className="badge">{s}</span>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="card">
            <h2 className="text-lg font-semibold text-stone-900">Learn with {firstName}</h2>
            <p className="mt-1 text-sm text-stone-600">
              Book a free demo class, try a live session and get a level recommendation.
            </p>
            <Link href={`/demo?expert=${encodeURIComponent(expert.full_name)}`} className="btn-primary mt-4 w-full">
              Book a free demo
            </Link>
          </div>
          {cohorts.length > 0 && (
            <div className="card">
              <h2 className="font-semibold text-stone-900">Open cohorts</h2>
              <ul className="mt-3 space-y-4 text-sm">
                {cohorts.map((c) => (
                  <li key={c.id}>
                    <p className="font-medium text-stone-900">{c.title}</p>
                    {c.courses && (
                      <Link href={`/courses/${c.courses.slug}`} className="text-orange-700 hover:underline">
                        {c.courses.title} ({LEVEL_LABELS[c.courses.level] ?? c.courses.level})
                      </Link>
                    )}
                    <p className="text-stone-600">Starts {formatDate(c.starts_on)}</p>
                    {c.schedule_note && <p className="text-stone-600">{c.schedule_note}</p>}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
