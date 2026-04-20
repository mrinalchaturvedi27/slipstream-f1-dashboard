import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date, opts?: Intl.DateTimeFormatOptions) {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...opts,
  }).format(d);
}

export function formatTime(date: string | Date) {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
}

export function ordinal(n: number) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

export function parseSessionDate(date?: string, time?: string) {
  if (!date) return null;
  const iso = time ? `${date}T${time}` : `${date}T00:00:00Z`;
  const d = new Date(iso);
  return isNaN(d.getTime()) ? null : d;
}

/** Build a race/session ISO timestamp. Handles Jolpica's `time` field which
 *  already includes the trailing "Z" — appending another would produce "ZZ"
 *  and a NaN Date. Returns null if the date is missing. */
export function sessionISO(date?: string, time?: string): string | null {
  if (!date) return null;
  if (!time) return `${date}T00:00:00Z`;
  // Normalize: strip one trailing Z (if any), re-add exactly one.
  const t = time.endsWith("Z") ? time.slice(0, -1) : time;
  return `${date}T${t}Z`;
}
