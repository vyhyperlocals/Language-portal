"use client";

import { useMemo, useState } from "react";
import type { VocabItem } from "@/lib/vocab";

/** Flip-card practice for a lesson's vocabulary. Nothing is saved: it is a quick self-test. */
export function Flashcards({ items, csvHref, ankiHref }: { items: VocabItem[]; csvHref: string; ankiHref: string }) {
  const [queue, setQueue] = useState<number[]>(() => items.map((_, i) => i));
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(0);
  const [englishFirst, setEnglishFirst] = useState(false);

  const total = items.length;
  const current = queue.length ? items[queue[0]] : null;
  const done = queue.length === 0;

  const answer = (knewIt: boolean) => {
    setFlipped(false);
    setQueue((q) => {
      const [head, ...rest] = q;
      return knewIt ? rest : [...rest, head];
    });
    if (knewIt) setKnown((k) => k + 1);
  };
  const restart = (shuffle: boolean) => {
    const order = items.map((_, i) => i);
    if (shuffle) for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    setQueue(order);
    setKnown(0);
    setFlipped(false);
  };
  const pct = useMemo(() => (total ? Math.round((known / total) * 100) : 0), [known, total]);

  return (
    <section aria-labelledby="flash-heading" className="card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="flash-heading" className="font-display text-xl font-bold text-navy-900">Flashcards · {total} cards</h2>
          <p className="text-sm text-stone-600">Tap the card to reveal it. Words you miss come back until you know them.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={csvHref} className="btn-secondary px-3 py-1.5 text-sm" download>Download CSV</a>
          <a href={ankiHref} className="btn-secondary px-3 py-1.5 text-sm" download>Anki file</a>
        </div>
      </div>

      <div className="mt-4" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Cards known">
        <div className="h-2 overflow-hidden rounded-full bg-stone-100">
          <div className="h-full rounded-full bg-orange-600 transition-all" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-1 text-xs text-stone-600">{known} of {total} known · {queue.length} to go</p>
      </div>

      {done ? (
        <div className="mt-4 rounded-2xl bg-orange-50 p-8 text-center ring-1 ring-orange-200" role="status">
          <p className="font-display text-2xl font-bold text-navy-900">All {total} cards done! शाबाश</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button type="button" className="btn-primary" onClick={() => restart(true)}>Practise again (shuffled)</button>
          </div>
        </div>
      ) : (
        current && (
          <>
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              aria-live="polite"
              className="mt-4 flex min-h-48 w-full flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-navy-800 to-navy-950 p-6 text-center text-white shadow-lg ring-2 ring-orange-400/60 transition hover:-translate-y-0.5"
            >
              {(englishFirst ? !flipped : flipped) ? (
                <>
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-300">Meaning</span>
                  <span className="mt-3 font-display text-3xl font-bold">{current.english}</span>
                </>
              ) : (
                <>
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-300">Hindi</span>
                  <span className="hindi mt-3 text-5xl font-bold" lang="hi">{current.hindi}</span>
                </>
              )}
              {flipped && (
                <span className="mt-4 text-sm text-navy-100">
                  {englishFirst ? <span className="hindi text-xl" lang="hi">{current.hindi}</span> : current.english}
                  {current.roman && <span className="ml-2 italic text-orange-200">({current.roman})</span>}
                </span>
              )}
              {!flipped && <span className="mt-4 text-xs text-navy-200">Tap to flip</span>}
            </button>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-sm text-stone-700">
                <input type="checkbox" checked={englishFirst} onChange={(e) => { setEnglishFirst(e.target.checked); setFlipped(false); }} />
                Show the meaning first
              </label>
              <div className="flex gap-2">
                <button type="button" className="btn-secondary" onClick={() => answer(false)} disabled={!flipped}>Again</button>
                <button type="button" className="btn-primary" onClick={() => answer(true)} disabled={!flipped}>I knew it</button>
              </div>
            </div>
          </>
        )
      )}
    </section>
  );
}
