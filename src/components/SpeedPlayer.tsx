"use client";

import { useEffect, useRef, useState } from "react";

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5];
const KEY = "hu-playback-rate";

/** An audio or video player with speed buttons. The speed you pick is remembered for the next lesson. */
export function SpeedPlayer({ kind, src, title, className = "" }: { kind: "audio" | "video"; src: string; title: string; className?: string }) {
  const ref = useRef<HTMLMediaElement | null>(null);
  const [rate, setRate] = useState(1);

  useEffect(() => {
    const saved = Number(window.localStorage.getItem(KEY));
    if (SPEEDS.includes(saved)) {
      setRate(saved);
      if (ref.current) ref.current.playbackRate = saved;
    }
  }, []);

  const choose = (r: number) => {
    setRate(r);
    if (ref.current) {
      ref.current.playbackRate = r;
      ref.current.preservesPitch = true;
    }
    window.localStorage.setItem(KEY, String(r));
  };

  return (
    <div>
      {kind === "audio" ? (
        <audio
          ref={ref as React.RefObject<HTMLAudioElement>}
          src={src}
          controls
          preload="none"
          className={`w-full ${className}`}
          onLoadedMetadata={(e) => (e.currentTarget.playbackRate = rate)}
        />
      ) : (
        <video
          ref={ref as React.RefObject<HTMLVideoElement>}
          src={src}
          controls
          preload="metadata"
          title={title}
          className={`w-full ${className}`}
          onLoadedMetadata={(e) => (e.currentTarget.playbackRate = rate)}
        />
      )}
      <div className={`mt-2 flex flex-wrap items-center gap-1.5 ${kind === "video" ? "px-1 pb-1 text-white" : ""}`} role="group" aria-label="Playback speed">
        <span className={`mr-1 text-xs font-semibold ${kind === "video" ? "text-navy-100" : "text-stone-600"}`}>Speed</span>
        {SPEEDS.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => choose(r)}
            aria-pressed={rate === r}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
              rate === r ? "bg-navy-900 text-orange-300 ring-1 ring-orange-400" : kind === "video" ? "bg-white/10 text-white hover:bg-white/20" : "bg-white text-stone-700 ring-1 ring-stone-300 hover:bg-orange-50"
            }`}
          >
            {r}×
          </button>
        ))}
      </div>
    </div>
  );
}
