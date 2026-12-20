/** A slow, endless band of Hindi words. Pure CSS: it pauses on hover and stands still for reduced motion. */
export function Marquee({ items }: { items: { hindi: string; english: string }[] }) {
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center gap-10 pr-10" aria-hidden={hidden || undefined}>
      {items.map((w) => (
        <li key={w.hindi} className="flex items-baseline gap-3 whitespace-nowrap">
          <span className="hindi font-display text-2xl font-semibold text-navy-900 sm:text-3xl" lang="hi">{w.hindi}</span>
          <span className="text-sm font-medium uppercase tracking-[0.2em] text-orange-700">{w.english}</span>
          <span className="ml-7 h-1.5 w-1.5 rotate-45 bg-orange-400" aria-hidden="true" />
        </li>
      ))}
    </ul>
  );
  return (
    <div className="marquee overflow-hidden border-y border-orange-200 bg-white/70 py-5" aria-label="Hindi words you will learn">
      <div className="marquee-track flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
