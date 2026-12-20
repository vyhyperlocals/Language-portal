/** The "हि" logo tile: navy with gold lettering, as on the brand flyer. */
export function BrandMark({ className = "h-9 w-9 text-lg" }: { className?: string }) {
  return (
    <span
      className={`hindi flex shrink-0 items-center justify-center rounded-lg bg-navy-900 font-bold leading-none text-orange-300 ring-1 ring-orange-400/70 ${className}`}
      aria-hidden="true"
    >
      हि
    </span>
  );
}
