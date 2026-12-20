import type { Course } from "./types";

export function formatPrice(course: Pick<Course, "price_inr" | "price_usd" | "price_on_request">): string {
  if (course.price_on_request) return "Price on request";
  if (course.price_inr === 0 && course.price_usd === 0) return "Free";
  const inr = new Intl.NumberFormat("en-IN").format(course.price_inr);
  return `₹${inr} · $${course.price_usd}`;
}

export function formatDate(date: string | null): string {
  if (!date) return "TBA";
  // Dates without a time are calendar dates, so format them in UTC to avoid day shifts.
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(date));
}

export function str(fd: FormData, key: string): string {
  return String(fd.get(key) ?? "").trim();
}

export function optional(fd: FormData, key: string): string | null {
  const value = str(fd, key);
  return value === "" ? null : value;
}

export function intOr(fd: FormData, key: string, fallback: number): number {
  const n = Number.parseInt(str(fd, key), 10);
  return Number.isFinite(n) ? n : fallback;
}

/** Only allow http(s) links in user-entered URL fields. */
export function safeUrl(value: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

/** Downloads typed one per line as "Title | https://link". Lines without a safe link are dropped. */
export function parseResources(text: string): { title: string; url: string }[] {
  return text
    .split(/\r?\n/)
    .map((line) => {
      const [title, ...rest] = line.split("|");
      const url = safeUrl(rest.join("|").trim());
      return { title: (title ?? "").trim().slice(0, 120), url: url ?? "" };
    })
    .filter((r) => r.title && r.url)
    .slice(0, 20);
}

/** Turns a normal YouTube or Vimeo link into its embeddable form. Other links are returned unchanged. */
export function toEmbedUrl(value: string | null): string | null {
  const url = safeUrl(value);
  if (!url) return null;
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");
    if (host === "youtube.com" || host === "m.youtube.com") {
      const id = u.pathname === "/watch" ? u.searchParams.get("v") : u.pathname.startsWith("/embed/") ? u.pathname.slice(7) : null;
      if (id && /^[\w-]{6,20}$/.test(id)) return `https://www.youtube.com/embed/${id}`;
    }
    if (host === "youtu.be") {
      const id = u.pathname.slice(1);
      if (/^[\w-]{6,20}$/.test(id)) return `https://www.youtube.com/embed/${id}`;
    }
    if (host === "vimeo.com") {
      const id = u.pathname.slice(1);
      if (/^\d+$/.test(id)) return `https://player.vimeo.com/video/${id}`;
    }
  } catch {
    return url;
  }
  return url;
}

export const isDirectVideo = (url: string) => /\.(mp4|webm|ogg)(\?.*)?$/i.test(url);

/** 360 -> "6 h", 90 -> "1.5 h", 45 -> "45 min". */
export function formatHours(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  return `${(minutes / 60).toFixed(1).replace(/\.0$/, "")} h`;
}
