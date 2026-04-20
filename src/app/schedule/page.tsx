import Link from "next/link";
import { getCurrentSchedule } from "@/lib/api";
import { flagFor } from "@/lib/teams";
import { PageHeader } from "@/components/ui/section";
import { Badge } from "@/components/ui/badge";
import { Countdown } from "@/components/ui/countdown";
import { formatDate, formatTime, parseSessionDate, sessionISO } from "@/lib/utils";
import { Zap, MapPin, Calendar, ChevronRight } from "lucide-react";

export const revalidate = 600;

export default async function SchedulePage() {
  const schedule = await getCurrentSchedule();
  const now = Date.now();
  const totalRounds = schedule.length;

  const completed = schedule.filter((r) => {
    const t = parseSessionDate(r.date, r.time);
    return t && t.getTime() < now;
  }).length;

  const next = schedule.find((r) => {
    const t = parseSessionDate(r.date, r.time);
    return t && t.getTime() > now;
  });

  return (
    <>
      <PageHeader
        eyebrow="2026 Calendar"
        title="Race Schedule"
        description={`${totalRounds} rounds across the world. ${completed} completed, ${totalRounds - completed} to go.`}
      >
        {next && (
          <div className="panel p-4 min-w-[280px]">
            <div className="text-[10px] uppercase tracking-[0.25em] text-[var(--muted)] mb-1">
              Next: {next.raceName.replace(" Grand Prix", " GP")}
            </div>
            <Countdown targetISO={sessionISO(next.date, next.time)!} />
          </div>
        )}
      </PageHeader>

      <div className="px-4 md:px-8 py-8 max-w-[1500px] mx-auto">
        <div className="space-y-3">
          {schedule.map((r) => {
            const raceTime = parseSessionDate(r.date, r.time);
            const isFuture = !!raceTime && raceTime.getTime() > now;
            const isNext = next?.round === r.round;
            return (
              <Link
                key={`${r.season}-${r.round}`}
                href={`/races/${r.season}/${r.round}`}
                className={`group relative block panel p-5 hover:border-white/20 transition-all ${
                  isNext ? "border-[var(--accent)]/50 bg-[var(--accent)]/[0.04]" : ""
                } ${!isFuture && !isNext ? "opacity-70 hover:opacity-100" : ""}`}
              >
                {isNext && (
                  <div className="absolute top-0 left-5 right-5 h-[2px] bg-gradient-to-r from-transparent via-[var(--accent)] to-transparent" />
                )}
                <div className="grid grid-cols-[60px,1fr] md:grid-cols-[60px,1fr,1fr,auto] gap-4 items-center">
                  <div className="flex flex-col items-center justify-center text-center">
                    <div className="text-[10px] text-[var(--muted)] uppercase tracking-[0.2em]">Round</div>
                    <div className="font-[family-name:var(--font-display)] text-3xl font-black f1-number text-white">
                      {r.round}
                    </div>
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-2xl">{flagFor(r.Circuit.Location.country)}</span>
                      <h3 className="font-bold text-base md:text-lg text-white truncate group-hover:text-gradient-red transition-colors">
                        {r.raceName}
                      </h3>
                      {isNext && <Badge color="#e10600">Next Up</Badge>}
                      {!isFuture && !isNext && <Badge>Completed</Badge>}
                      {r.Sprint && (
                        <Badge color="#FFD700">
                          <Zap className="w-2.5 h-2.5" /> Sprint
                        </Badge>
                      )}
                    </div>
                    <div className="text-xs text-[var(--muted)] flex items-center gap-2 truncate">
                      <MapPin className="w-3 h-3 shrink-0" />
                      {r.Circuit.circuitName} · {r.Circuit.Location.locality}, {r.Circuit.Location.country}
                    </div>
                  </div>

                  <div className="hidden md:flex items-center gap-4 text-xs text-[var(--muted)] flex-wrap">
                    {r.FirstPractice && (
                      <span className="f1-number">
                        FP1 {formatTime(`${r.FirstPractice.date}T${r.FirstPractice.time ?? "00:00:00"}`)}
                      </span>
                    )}
                    {r.Qualifying && (
                      <span className="f1-number">
                        Q {formatTime(`${r.Qualifying.date}T${r.Qualifying.time ?? "00:00:00"}`)}
                      </span>
                    )}
                  </div>

                  <div className="hidden md:flex flex-col items-end justify-center min-w-[120px]">
                    <div className="flex items-center gap-1.5 text-[10px] text-[var(--muted)] uppercase tracking-[0.2em]">
                      <Calendar className="w-3 h-3" /> Race Day
                    </div>
                    <div className="f1-number font-bold text-white tabular-nums">
                      {formatDate(r.date)}
                    </div>
                    {r.time && (
                      <div className="f1-number text-xs text-[var(--muted)] tabular-nums">
                        {formatTime(`${r.date}T${r.time}`)} UTC
                      </div>
                    )}
                  </div>
                </div>

                <div className="md:hidden flex items-center justify-between mt-3 text-xs text-[var(--muted)]">
                  <span className="f1-number">{formatDate(r.date)}{r.time ? ` · ${formatTime(`${r.date}T${r.time}`)}` : ""}</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
}
