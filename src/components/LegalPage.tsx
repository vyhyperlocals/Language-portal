import type { ReactNode } from "react";

export interface LegalSection {
  title: string;
  body: ReactNode;
}

/** Plain, readable layout shared by the privacy policy and the terms. */
export function LegalPage({
  title,
  updated,
  intro,
  sections,
}: {
  title: string;
  updated: string;
  intro: ReactNode;
  sections: LegalSection[];
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-display text-4xl font-bold tracking-tight text-navy-900">{title}</h1>
      <p className="mt-2 text-sm text-stone-500">Last updated: {updated}</p>
      <div className="mt-6 space-y-3 text-stone-700">{intro}</div>
      <div className="mt-10 space-y-9">
        {sections.map((s, i) => (
          <section key={s.title}>
            <h2 className="text-xl font-bold text-stone-900">
              {i + 1}. {s.title}
            </h2>
            <div className="mt-3 space-y-3 leading-relaxed text-stone-700 [&_a]:font-medium [&_a]:text-orange-700 [&_a]:underline [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1">
              {s.body}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
