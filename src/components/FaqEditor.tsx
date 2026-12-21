"use client";

import { useState } from "react";

export interface FaqItem {
  q: string;
  a: string;
}

/** Edit, add, remove and reorder questions. The result travels in one hidden field when the form is saved. */
export function FaqEditor({ initial }: { initial: FaqItem[] }) {
  const [items, setItems] = useState<FaqItem[]>(initial);

  const update = (i: number, patch: Partial<FaqItem>) => setItems((xs) => xs.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const move = (i: number, d: number) =>
    setItems((xs) => {
      const j = i + d;
      if (j < 0 || j >= xs.length) return xs;
      const c = [...xs];
      [c[i], c[j]] = [c[j], c[i]];
      return c;
    });
  const remove = (i: number) => setItems((xs) => xs.filter((_, j) => j !== i));
  const small = "rounded-md px-2 py-1 text-xs font-medium text-stone-700 ring-1 ring-stone-300 hover:bg-stone-50 disabled:opacity-40";

  return (
    <div>
      <input type="hidden" name="faqs" value={JSON.stringify(items)} />
      <ol className="space-y-4">
        {items.map((it, i) => (
          <li key={i} className="rounded-xl border border-stone-200 bg-white p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Question {i + 1}</p>
              <div className="flex gap-1.5">
                <button type="button" className={small} onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move question ${i + 1} up`}>↑</button>
                <button type="button" className={small} onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label={`Move question ${i + 1} down`}>↓</button>
                <button type="button" className={`${small} hover:text-red-700`} onClick={() => remove(i)} aria-label={`Remove question ${i + 1}`}>Remove</button>
              </div>
            </div>
            <label htmlFor={`faq-q-${i}`} className="label mt-2">Question</label>
            <input id={`faq-q-${i}`} value={it.q} onChange={(e) => update(i, { q: e.target.value })} maxLength={200} className="input" />
            <label htmlFor={`faq-a-${i}`} className="label mt-3">Answer</label>
            <textarea id={`faq-a-${i}`} value={it.a} onChange={(e) => update(i, { a: e.target.value })} rows={3} maxLength={2000} className="input" />
          </li>
        ))}
      </ol>
      <button type="button" className="btn-secondary mt-4" onClick={() => setItems((xs) => (xs.length >= 30 ? xs : [...xs, { q: "", a: "" }]))}>
        + Add a question
      </button>
    </div>
  );
}
