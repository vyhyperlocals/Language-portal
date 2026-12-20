"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const LETTERS = [
  { ch: "अ", roman: "a", hint: "like the a in “about”" },
  { ch: "आ", roman: "aa", hint: "like the a in “father”, held longer" },
  { ch: "क", roman: "ka", hint: "a plain k, like in “skate”, with no puff of air" },
  { ch: "ख", roman: "kha", hint: "a k with a strong puff of air, like in “kite”" },
  { ch: "ग", roman: "ga", hint: "like the g in “go”" },
  { ch: "म", roman: "ma", hint: "like the m in “mother”" },
  { ch: "न", roman: "na", hint: "like the n in “name”, with the tongue against the teeth" },
  { ch: "र", roman: "ra", hint: "a light, quick tap of the tongue" },
  { ch: "स", roman: "sa", hint: "like the s in “sun”" },
  { ch: "ह", roman: "ha", hint: "like the h in “home”" },
] as const;

const FALLBACK_FONT = '"Noto Sans Devanagari Variable", "Inter Variable", system-ui, sans-serif';

/**
 * A warm-up board: look at a Devanagari letter, then trace it with a mouse, finger or stylus.
 * It does not score or recognise anything. Your tutor teaches the stroke order and sound in class.
 */
export function TraceBoard() {
  const [index, setIndex] = useState(2);
  const [guide, setGuide] = useState(true);
  const stack = useRef<HTMLDivElement | null>(null);
  const guideRef = useRef<HTMLCanvasElement | null>(null);
  const inkRef = useRef<HTMLCanvasElement | null>(null);
  const size = useRef({ w: 0, h: 0, dpr: 1 });
  const indexRef = useRef(index);
  indexRef.current = index;

  const fontFamily = useCallback(
    () => getComputedStyle(document.documentElement).getPropertyValue("--font-hindi").trim() || FALLBACK_FONT,
    [],
  );

  const paintGuide = useCallback(() => {
    const canvas = guideRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const { w, h, dpr } = size.current;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // writing lines
    ctx.strokeStyle = "rgba(150, 108, 24, 0.22)";
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 6]);
    for (const y of [h * 0.22, h * 0.5, h * 0.78]) {
      ctx.beginPath();
      ctx.moveTo(16, y);
      ctx.lineTo(w - 16, y);
      ctx.stroke();
    }

    // the letter: soft fill with a dashed outline to follow
    const px = Math.min(h * 0.82, w * 0.62);
    ctx.font = `700 ${px}px ${fontFamily()}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(210, 165, 64, 0.2)";
    ctx.fillText(LETTERS[indexRef.current].ch, w / 2, h * 0.52);
    ctx.setLineDash([7, 7]);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "rgba(13, 29, 68, 0.45)";
    ctx.strokeText(LETTERS[indexRef.current].ch, w / 2, h * 0.52);
    ctx.setLineDash([]);
  }, [fontFamily]);

  const clearInk = useCallback(() => {
    const canvas = inkRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, []);

  // size both canvases to the box, and keep them sharp on high-density screens
  useEffect(() => {
    const box = stack.current;
    const g = guideRef.current;
    const ink = inkRef.current;
    if (!box || !g || !ink) return;
    let destroyed = false;
    let lastW = 0;

    const fit = () => {
      const r = box.getBoundingClientRect();
      const w = Math.round(r.width);
      const h = Math.round(r.height);
      if (!w || !h || w === lastW) return;
      lastW = w;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      size.current = { w, h, dpr };
      for (const c of [g, ink]) {
        c.width = Math.round(w * dpr);
        c.height = Math.round(h * dpr);
      }
      const ictx = ink.getContext("2d");
      if (ictx) ictx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paintGuide();
    };

    const ro = new ResizeObserver(fit);
    ro.observe(box);
    Promise.resolve(document.fonts?.load(`700 64px ${fontFamily()}`, "अकम").catch(() => [])).then(() => {
      if (destroyed) return;
      lastW = 0;
      fit();
    });
    return () => {
      destroyed = true;
      ro.disconnect();
    };
  }, [fontFamily, paintGuide]);

  // new letter: fresh board
  useEffect(() => {
    paintGuide();
    clearInk();
  }, [index, paintGuide, clearInk]);

  // drawing
  useEffect(() => {
    const canvas = inkRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let drawing = false;
    let prev: { x: number; y: number } | null = null;
    let mid: { x: number; y: number } | null = null;

    const point = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const style = () => {
      const { dpr, h } = size.current;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#0d1d44";
      ctx.lineWidth = Math.max(6, h / 26);
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      drawing = true;
      canvas.setPointerCapture(e.pointerId);
      prev = point(e);
      mid = prev;
      style();
      ctx.beginPath();
      ctx.arc(prev.x, prev.y, ctx.lineWidth / 2, 0, Math.PI * 2);
      ctx.fillStyle = "#0d1d44";
      ctx.fill();
      e.preventDefault();
    };
    const move = (e: PointerEvent) => {
      if (!drawing || !prev || !mid) return;
      const p = point(e);
      const m = { x: (prev.x + p.x) / 2, y: (prev.y + p.y) / 2 };
      style();
      ctx.beginPath();
      ctx.moveTo(mid.x, mid.y);
      ctx.quadraticCurveTo(prev.x, prev.y, m.x, m.y);
      ctx.stroke();
      prev = p;
      mid = m;
    };
    const up = (e: PointerEvent) => {
      drawing = false;
      prev = mid = null;
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
    };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    return () => {
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
    };
  }, []);

  const go = (d: number) => setIndex((i) => (i + d + LETTERS.length) % LETTERS.length);
  const cur = LETTERS[index];
  const btn =
    "inline-flex items-center justify-center rounded-lg border border-orange-300 bg-white px-3.5 py-2 text-sm font-semibold text-navy-900 transition hover:-translate-y-0.5 hover:bg-orange-50";

  return (
    <div className="rounded-3xl bg-white p-4 shadow-xl ring-2 ring-orange-400/60 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div aria-live="polite">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-700">Trace this letter</p>
          <p className="mt-1 text-sm text-stone-700">
            <span className="hindi text-xl font-bold text-navy-900" lang="hi">{cur.ch}</span>{" "}
            <strong className="text-navy-900">{cur.roman}</strong>, {cur.hint}
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" className={btn} onClick={() => go(-1)} aria-label="Previous letter">←</button>
          <button type="button" className={btn} onClick={() => go(1)} aria-label="Next letter">→</button>
        </div>
      </div>

      <div
        ref={stack}
        className="relative mt-4 h-64 overflow-hidden rounded-2xl bg-[#fffdf7] ring-1 ring-orange-200 sm:h-80"
        role="group"
        aria-label={`Practice board for the letter ${cur.ch}. Drawing needs a mouse, finger or stylus.`}
      >
        <canvas
          ref={guideRef}
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full transition-opacity duration-300 ${guide ? "opacity-100" : "opacity-0"}`}
        />
        <canvas ref={inkRef} aria-hidden="true" className="absolute inset-0 h-full w-full cursor-crosshair touch-none" />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" className={btn} onClick={clearInk}>Clear</button>
        <button type="button" className={btn} aria-pressed={guide} onClick={() => setGuide((g) => !g)}>
          {guide ? "Hide guide" : "Show guide"}
        </button>
        <ul className="ml-auto flex flex-wrap gap-1.5" aria-label="Choose a letter">
          {LETTERS.map((l, i) => (
            <li key={l.ch}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`${l.ch}, ${l.roman}`}
                aria-current={i === index ? "true" : undefined}
                className={`hindi h-9 w-9 rounded-lg text-lg font-semibold transition ${
                  i === index ? "bg-navy-900 text-orange-300" : "bg-orange-50 text-navy-900 ring-1 ring-orange-200 hover:bg-orange-100"
                }`}
                lang="hi"
              >
                {l.ch}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-3 text-xs text-stone-600">
        A warm-up only: nothing is scored. Your tutor teaches the correct stroke order and sound live.
      </p>
    </div>
  );
}
