"use client";

import { useEffect, useRef } from "react";

type Mode = "letters" | "dust";
type Variant = "light" | "dark";

const GLYPHS = [..."अआइईउऊएऐओऔकखगघचछजझटठडढतथदधनपफबभमयरलवशषसह"];
const FALLBACK_FONT = '"Noto Sans Devanagari Variable", "Inter Variable", system-ui, sans-serif';

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  glyph: string;
  alpha: number;
  phase: number;
  speed: number;
  navy: boolean;
};

/**
 * A calm canvas backdrop. "letters" drifts Devanagari letters and links the near ones with hairlines, and the
 * letters shy away from the pointer. "dust" is slow gold motes for dark bands.
 * Decorative only: it never takes pointer events or focus, pauses off screen and in a hidden tab, and draws a
 * single still frame for people who prefer reduced motion.
 */
export function DevanagariField({
  variant = "light",
  mode = "letters",
  density = 1,
  className = "",
}: {
  variant?: Variant;
  mode?: Mode;
  /** 1 is the default amount; use less for smaller or busier areas. */
  density?: number;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const dark = variant === "dark";
    const gold = dark ? "236, 200, 110" : "150, 108, 24";
    const ink = dark ? "255, 255, 255" : "13, 29, 68";
    const fontFamily =
      getComputedStyle(document.documentElement).getPropertyValue("--font-hindi").trim() || FALLBACK_FONT;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let particles: Particle[] = [];
    let raf = 0;
    let onScreen = true;
    let tabVisible = !document.hidden;
    let destroyed = false;
    let last = 0;
    const pointer = { x: -9999, y: -9999 };

    const rand = (a: number, b: number) => a + Math.random() * (b - a);

    const seed = () => {
      const area = w * h;
      if (mode === "dust") {
        const n = Math.round(Math.min(90, Math.max(14, area / 14000)) * density);
        particles = Array.from({ length: n }, () => ({
          x: rand(0, w),
          y: rand(0, h),
          vx: rand(-0.01, 0.01),
          vy: rand(-0.035, -0.008),
          size: rand(0.7, 2.2),
          glyph: "",
          alpha: rand(0.25, 0.7),
          phase: rand(0, Math.PI * 2),
          speed: rand(0.4, 1.2),
          navy: false,
        }));
        return;
      }
      const n = Math.round(Math.min(44, Math.max(8, area / 24000)) * density);
      particles = Array.from({ length: n }, () => ({
        x: rand(0, w),
        y: rand(0, h),
        vx: rand(-0.012, 0.012),
        vy: rand(-0.016, 0.01),
        size: rand(16, 46),
        glyph: GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
        alpha: rand(dark ? 0.07 : 0.06, dark ? 0.2 : 0.17),
        phase: rand(0, Math.PI * 2),
        speed: rand(0.3, 0.9),
        navy: Math.random() < 0.3,
      }));
    };

    const resize = () => {
      const r = host.getBoundingClientRect();
      const nw = Math.max(1, Math.round(r.width));
      const nh = Math.max(1, Math.round(r.height));
      if (nw === w && nh === h && canvas.width) return;
      w = nw;
      h = nh;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
      draw(0);
    };

    const step = (dt: number) => {
      for (const p of particles) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (mode === "letters" && finePointer) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 150 * 150 && d2 > 1) {
            const d = Math.sqrt(d2);
            const push = ((150 - d) / 150) * 0.0022 * dt;
            p.vx += (dx / d) * push;
            p.vy += (dy / d) * push;
          }
          // ease back toward a gentle drift
          p.vx *= 0.995;
          p.vy *= 0.995;
        }
        const pad = p.size * 1.5;
        if (p.x < -pad) p.x = w + pad;
        else if (p.x > w + pad) p.x = -pad;
        if (p.y < -pad) p.y = h + pad;
        else if (p.y > h + pad) p.y = -pad;
      }
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, w, h);
      const t = time / 1000;

      if (mode === "dust") {
        for (const p of particles) {
          const tw = 0.55 + 0.45 * Math.sin(t * p.speed + p.phase);
          const a = p.alpha * tw;
          ctx.fillStyle = `rgba(${gold}, ${a * 0.18})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(${gold}, ${a})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        return;
      }

      // hairlines between neighbours
      ctx.lineWidth = 1;
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 170 * 170) {
            const k = 1 - Math.sqrt(d2) / 170;
            ctx.strokeStyle = `rgba(${gold}, ${k * (dark ? 0.16 : 0.14)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const p of particles) {
        const near = finePointer ? Math.max(0, 1 - Math.hypot(p.x - pointer.x, p.y - pointer.y) / 200) : 0;
        const breathe = 0.8 + 0.2 * Math.sin(t * p.speed + p.phase);
        const a = Math.min(0.5, p.alpha * breathe + near * 0.18);
        ctx.font = `600 ${p.size}px ${fontFamily}`;
        ctx.fillStyle = `rgba(${p.navy ? ink : gold}, ${p.navy ? a * 0.8 : a})`;
        ctx.fillText(p.glyph, p.x, p.y);
      }
    };

    const loop = (now: number) => {
      raf = 0;
      if (destroyed || !onScreen || !tabVisible) return;
      const dt = Math.min(48, last ? now - last : 16);
      last = now;
      step(dt);
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (reduced || raf || destroyed || !onScreen || !tabVisible) return;
      last = 0;
      raf = requestAnimationFrame(loop);
    };

    const onPointer = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    };
    const onLeave = () => {
      pointer.x = pointer.y = -9999;
    };
    const onVisibility = () => {
      tabVisible = !document.hidden;
      if (tabVisible) start();
    };

    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) start();
    });
    io.observe(host);
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    document.addEventListener("visibilitychange", onVisibility);
    if (finePointer && !reduced && mode === "letters") {
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.addEventListener("pointerleave", onLeave);
    }

    // Make sure the Devanagari glyphs are loaded before the first letters are painted.
    const ready = mode === "letters" ? document.fonts?.load(`600 32px ${fontFamily}`, "अकम").catch(() => []) : Promise.resolve([]);
    Promise.resolve(ready).then(() => {
      if (destroyed) return;
      resize();
      draw(0);
      start();
    });

    return () => {
      destroyed = true;
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [variant, mode, density]);

  return <canvas ref={canvasRef} aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}
