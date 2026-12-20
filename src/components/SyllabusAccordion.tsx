import { formatHours } from "@/lib/format";
import type { SyllabusItem } from "@/lib/types";

/** Lessons grouped by module. The first module starts open; the rest open on click. */
export function SyllabusAccordion({ items }: { items: SyllabusItem[] }) {
  const groups: { name: string; lessons: { item: SyllabusItem; number: number }[] }[] = [];
  items.forEach((item, i) => {
    const name = item.module?.trim() || "Lessons";
    let group = groups.find((g) => g.name === name);
    if (!group) {
      group = { name, lessons: [] };
      groups.push(group);
    }
    group.lessons.push({ item, number: i + 1 });
  });

  return (
    <div className="mt-4 space-y-3">
      {groups.map((g, gi) => {
        const minutes = g.lessons.reduce((sum, l) => sum + (l.item.duration_min ?? 0), 0);
        return (
          <details key={g.name} open={gi === 0} className="group overflow-hidden rounded-xl border border-stone-200 bg-white">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 bg-orange-50/60 px-4 py-3 marker:hidden">
              <span className="font-display text-base font-bold text-navy-900">{g.name}</span>
              <span className="flex items-center gap-3 text-xs text-stone-600">
                {g.lessons.length} lesson{g.lessons.length === 1 ? "" : "s"}
                {minutes > 0 && ` · ${formatHours(minutes)}`}
                <span className="text-lg leading-none text-orange-700 transition group-open:rotate-45" aria-hidden="true">+</span>
              </span>
            </summary>
            <ol className="divide-y divide-stone-100">
              {g.lessons.map(({ item: l, number }) => (
                <li key={l.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-stone-100 text-xs font-semibold text-stone-700">
                    {number}
                  </span>
                  <span className="hindi min-w-0 flex-1 text-sm text-stone-900">{l.title}</span>
                  {l.is_preview && <span className="badge">Free preview</span>}
                  {l.has_quiz && <span className="badge-muted">Quiz</span>}
                  {l.has_audio && <span className="badge-muted">Audio</span>}
                  {l.has_video && <span className="badge-muted">Video</span>}
                  <span className="badge-muted capitalize">{l.kind}</span>
                  {l.duration_min ? <span className="hidden text-xs text-stone-500 sm:inline">{l.duration_min} min</span> : null}
                </li>
              ))}
            </ol>
          </details>
        );
      })}
    </div>
  );
}
