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

// Jolpica's `time` field already ends in "Z" — don't append another.
export function parseSessionDate(date?: string, time?: string) {
  if (!date) return null;
  const iso = time ? `${date}T${time}` : `${date}T00:00:00Z`;
  const d = new Date(iso);
  return isNaN(d.getTime()) ? null : d;
}

export function sessionISO(date?: string, time?: string): string | null {
  return parseSessionDate(date, time)?.toISOString() ?? null;
}

type RaceLike = { date: string; time?: string };

export function nextRace<T extends RaceLike>(schedule: T[], now = Date.now()): T | undefined {
  return schedule.find((r) => {
    const t = parseSessionDate(r.date, r.time);
    return !!t && t.getTime() > now;
  });
}

export function partitionSchedule<T extends RaceLike>(schedule: T[], now = Date.now()) {
  const completed: T[] = [];
  const upcoming: T[] = [];
  for (const r of schedule) {
    const t = parseSessionDate(r.date, r.time);
    if (t && t.getTime() >= now) upcoming.push(r);
    else completed.push(r);
  }
  return { completed, upcoming };
}
