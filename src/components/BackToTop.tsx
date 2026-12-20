"use client";

export function BackToTop() {
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
      className="group inline-flex items-center gap-2 rounded-full border border-orange-300/40 px-4 py-2 text-sm font-medium text-navy-100 transition hover:border-orange-300 hover:text-white print:hidden"
    >
      Back to top
      <svg viewBox="0 0 24 24" className="h-4 w-4 transition group-hover:-translate-y-0.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}
