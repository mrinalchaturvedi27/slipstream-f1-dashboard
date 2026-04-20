import Link from "next/link";
import { notFound } from "next/navigation";
import { getDriver, getDriverResults, getDriverSeasonStandings } from "@/lib/api";
import { getDriverMedia } from "@/lib/images";
import { teamFor, flagFor } from "@/lib/teams";
import { PageHeader } from "@/components/ui/section";
import { Stat } from "@/components/ui/stat";
import { PositionPill } from "@/components/ui/position-pill";
import { Badge } from "@/components/ui/badge";
import { DriverAvatar } from "@/components/ui/driver-avatar";
import { formatDate } from "@/lib/utils";
import { ArrowLeft, Trophy, Award, Flag } from "lucide-react";

export const revalidate = 600;

export default async function DriverDetail({ params }: { params: Promise<{ driverId: string }> }) {
  const { driverId } = await params;
  const [driver, results, seasonHistory, media] = await Promise.all([
    getDriver(driverId),
    getDriverResults(driverId).catch(() => []),
    getDriverSeasonStandings(driverId).catch(() => []),
    getDriverMedia(driverId).catch(() => null),
  ]);

  if (!driver) notFound();

  const recent = results.slice().reverse().slice(0, 12);
  const currentTeam = recent[0]?.Results?.[0]?.Constructor;
  const team = teamFor(currentTeam?.constructorId, currentTeam?.name);
  const acc = media?.teamColour || team.primary;

  const totals = seasonHistory.reduce(
    (acc, s) => {
      acc.points += parseFloat(s.points) || 0;
      acc.wins += parseInt(s.wins) || 0;
      acc.bestPos = Math.min(acc.bestPos, parseInt(s.position) || 99);
      return acc;
    },
    { points: 0, wins: 0, bestPos: 99 },
  );

  // Only count finalized seasons for championships — a mid-season leader
  // hasn't won the title yet.
  const currentYear = new Date().getFullYear();
  const championships = seasonHistory.filter(
    (s) => s.position === "1" && parseInt(s.season, 10) < currentYear,
  ).length;
  const seasons = seasonHistory.length;
  const age = Math.floor((Date.now() - new Date(driver.dateOfBirth).getTime()) / (1000 * 60 * 60 * 24 * 365.25));

  return (
    <>
      <PageHeader
        eyebrow={
          <Link href="/drivers" className="hover:text-white inline-flex items-center gap-1">
            <ArrowLeft className="w-3 h-3" /> Drivers
          </Link>
        }
        title={`${driver.givenName} ${driver.familyName}`}
        description={
          <span>
            {flagFor(driver.nationality)} {driver.nationality} · #{driver.permanentNumber ?? "—"} · {age} yrs
            {currentTeam && (
              <>
                {" "}· <span style={{ color: acc }} className="font-bold">{currentTeam.name}</span>
              </>
            )}
          </span>
        }
      >
        <div className="flex items-center gap-4">
          <DriverAvatar
            src={media?.headshot}
            initials={media?.acronym || driver.code || driver.familyName.slice(0, 3)}
            number={driver.permanentNumber ?? null}
            color={acc}
            size="xl"
          />
        </div>
      </PageHeader>

      <div className="px-4 md:px-8 py-8 max-w-[1500px] mx-auto space-y-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Stat label="Career Points" accent={acc} value={totals.points.toString()} />
          <Stat label="Career Wins" accent="#FFD700" value={totals.wins.toString()} hint={<><Trophy className="w-3 h-3 inline mr-1" />Race victories</>} />
          <Stat label="Championships" accent="#e10600" value={championships.toString()} hint={<><Award className="w-3 h-3 inline mr-1" />World titles</>} />
          <Stat label="Seasons" value={seasons.toString()} hint={<><Flag className="w-3 h-3 inline mr-1" />In F1</>} />
        </div>

        <div className="grid lg:grid-cols-[1fr,1.4fr] gap-6">
          <section>
            <h2 className="font-[family-name:var(--font-display)] text-lg font-black tracking-wider uppercase mb-3">Season History</h2>
            <div className="panel overflow-hidden max-h-[560px] overflow-y-auto">
              <div className="grid grid-cols-[60px,40px,1fr,60px] gap-2 px-4 py-2 text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] border-b border-[var(--border)] bg-[var(--surface-2)]/40 sticky top-0 backdrop-blur">
                <span>Season</span>
                <span>Pos</span>
                <span className="text-right">Points</span>
                <span className="text-right">Wins</span>
              </div>
              {seasonHistory.slice().reverse().map((s) => (
                <div
                  key={s.season}
                  className="grid grid-cols-[60px,40px,1fr,60px] gap-2 px-4 py-2.5 items-center border-b border-[var(--border)] last:border-0 hover:bg-white/[0.025] transition-colors"
                >
                  <Link
                    href={`/history/${s.season}`}
                    className="f1-number text-sm text-[var(--muted)] hover:text-white tabular-nums"
                  >
                    {s.season}
                  </Link>
                  <PositionPill position={s.position} size="sm" />
                  <span className="f1-number text-right text-sm tabular-nums">{s.points}</span>
                  <span className="f1-number text-right text-sm text-[var(--muted)] tabular-nums">{s.wins}</span>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="font-[family-name:var(--font-display)] text-lg font-black tracking-wider uppercase mb-3">Recent Races</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {recent.length === 0 && (
                <div className="panel p-6 text-center text-sm text-[var(--muted)]">No race results yet this season.</div>
              )}
              {recent.map((r) => {
                const res = r.Results?.[0];
                if (!res) return null;
                const t = teamFor(res.Constructor.constructorId, res.Constructor.name);
                return (
                  <Link
                    key={`${r.season}-${r.round}`}
                    href={`/races/${r.season}/${r.round}`}
                    className="panel p-4 hover:border-white/20 transition-colors group block"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{flagFor(r.Circuit.Location.country)}</span>
                        <Badge>R{r.round}</Badge>
                      </div>
                      <PositionPill position={res.position} size="sm" />
                    </div>
                    <div className="font-bold text-sm text-white truncate group-hover:text-gradient-red transition-colors">
                      {r.raceName.replace(" Grand Prix", " GP")}
                    </div>
                    <div className="text-[11px] text-[var(--muted)] mt-1">{formatDate(r.date)}</div>
                    <div className="mt-2 pt-2 border-t border-[var(--border)] flex items-center justify-between text-xs">
                      <span className="text-[var(--muted)]">Grid P{res.grid}</span>
                      <span className="f1-number font-bold" style={{ color: t.primary }}>+{res.points} pts</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
