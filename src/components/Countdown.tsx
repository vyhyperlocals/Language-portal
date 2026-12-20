"use client";

import { useEffect, useState } from "react";

function words(ms: number, durationMs: number): string {
  if (ms <= 0) return ms > -durationMs ? "In progress now" : "Started";
  const mins = Math.round(ms / 60000);
  if (mins < 60) return `Starts in ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `Starts in ${hours} h ${mins % 60} min`;
  const days = Math.floor(hours / 24);
  return `Starts in ${days} day${days === 1 ? "" : "s"} ${hours % 24} h`;
}

/** "Starts in 2 days 3 h", refreshed every minute. */
export function Countdown({ iso, durationMin }: { iso: string; durationMin: number }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(t);
  }, []);
  if (now === null) return null;
  return <span>{words(new Date(iso).getTime() - now, durationMin * 60000)}</span>;
}
