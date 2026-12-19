import type { Course } from "./types";

export function formatPrice(course: Pick<Course, "price_inr" | "price_usd">): string {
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
