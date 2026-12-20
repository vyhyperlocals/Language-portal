import Link from "next/link";
import { ExpertAvatar } from "./ExpertAvatar";
import type { ExpertProfile } from "@/lib/types";

export function ExpertCard({ expert }: { expert: ExpertProfile }) {
  return (
    <Link
      href={`/experts/${expert.slug}`}
      className="card group flex flex-col gap-4 transition hover:border-orange-300 hover:shadow-md"
    >
      <div className="flex items-center gap-4">
        <ExpertAvatar name={expert.full_name} url={expert.photo_url} size="lg" />
        <div className="min-w-0">
          <h3 className="font-display text-lg font-bold text-navy-900 group-hover:text-orange-700">{expert.full_name}</h3>
          {expert.headline && <p className="mt-0.5 text-sm text-stone-600">{expert.headline}</p>}
        </div>
      </div>
      {expert.credentials.length > 0 && (
        <ul className="space-y-1.5 text-sm text-stone-700">
          {expert.credentials.slice(0, 2).map((c) => (
            <li key={c} className="flex gap-2">
              <span className="mt-0.5 text-orange-700" aria-hidden="true">✓</span>
              <span>{c}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-1">
        {expert.specialties.slice(0, 3).map((s) => (
          <span key={s} className="badge-muted">{s}</span>
        ))}
        {expert.experience_years != null && expert.experience_years > 0 && (
          <span className="ml-auto text-xs font-medium text-stone-500">{expert.experience_years} yrs experience</span>
        )}
      </div>
    </Link>
  );
}
