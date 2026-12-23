import Link from "next/link";
import { ExpertAvatar } from "./ExpertAvatar";
import { Icon } from "./Icon";
import { shortName } from "@/lib/expert-name";
import type { ExpertProfile } from "@/lib/types";

/** A wide introduction used when the school has one tutor. */
export function FeaturedExpert({ expert }: { expert: ExpertProfile }) {
  return (
    <div className="grid overflow-hidden rounded-3xl bg-white shadow-lg ring-2 ring-orange-400/60 md:grid-cols-[340px_1fr]">
      <div className="bg-navy-900">
        {expert.photo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={expert.photo_url}
            alt={`Portrait of ${expert.full_name}`}
            loading="lazy"
            referrerPolicy="no-referrer"
            width={800}
            height={800}
            className="aspect-square h-full w-full object-cover object-top"
          />
        ) : (
          <div className="flex h-full min-h-64 items-center justify-center">
            <ExpertAvatar name={expert.full_name} url={null} size="xl" />
          </div>
        )}
      </div>
      <div className="p-6 sm:p-8">
        <h3 className="font-display text-2xl font-bold text-navy-900 sm:text-3xl">{expert.full_name}</h3>
        {expert.headline && <p className="mt-2 text-stone-700">{expert.headline}</p>}
        {expert.credentials.length > 0 && (
          <ul className="mt-5 space-y-2.5">
            {expert.credentials.slice(0, 4).map((c) => (
              <li key={c} className="flex gap-3 text-stone-800">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy-900 text-orange-300">
                  <Icon name="check" className="h-3.5 w-3.5" />
                </span>
                {c}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href={`/demo?expert=${encodeURIComponent(expert.full_name)}`} className="btn-primary px-6 py-3">
            Book a free demo with {shortName(expert.full_name)}
          </Link>
          <Link href={`/experts/${expert.slug}`} className="btn-gold px-6 py-3">
            Full profile
          </Link>
        </div>
      </div>
    </div>
  );
}
