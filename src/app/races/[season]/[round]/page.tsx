import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getRaceResults,
  getQualifyingResults,
  getSprintResults,
  getSeasonSchedule,
} from "@/lib/api";
import { teamFor, flagFor } from "@/lib/teams";
import { PageHeader } from "@/components/ui/section";
import { PositionPill } from "@/components/ui/position-pill";
import { Badge } from "@/components/ui/badge";
import { Stat } from "@/components/ui/stat";
import { formatDate, formatTime, parseSessionDate } from "@/lib/utils";
import { ArrowLeft, MapPin, Clock, Flag, Timer, Trophy } from "lucide-react";

export const revalidate = 300;

export default async function RaceDetail({
  params,
}: {
  params: Promise<{ season: string; round: string }>;
}) {
  const { season, round } = await params;
  const [race, quali, sprint] = await Promise.all([
    getRaceResults(season, round).catch(() => null),
    getQualifyingResults(season, round).catch(() => null),
    getSprintResults(season, round).catch(() => null),
  ]);

  // Future rounds have no results yet — fall back to schedule metadata so we
  // can still render the event header + "Results pending" panel.
  let meta = race ?? quali ?? sprint;
  if (!meta) {
    const schedule = await getSeasonSchedule(season).catch(() => []);
    meta = schedule.find((r) => r.round === String(round));
  }
  if (!meta) notFound();

  const raceTime = parseSessionDate(meta.date, meta.time);
  const isFuture = raceTime && raceTime.getTime() > Date.now();

  const winner = race?.Results?.[0];
  const winnerTeam = winner ? teamFor(winner.Constructor.constructorId, winner.Constructor.name) : null;
  const poleSitter = quali?.QualifyingResults?.[0];
  const fastestLap = race?.Results?.find((r) => r.FastestLap?.rank === "1");

  return (
    <>
      <PageHeader
        eyebrow={
          <Link href="/races" className="hover:text-white inline-flex items-center gap-1">
            <ArrowLeft className="w-3 h-3" /> Races
          </Link>
        }
        title={meta.raceName}
        description={
          <span className="flex items-center gap-2 flex-wrap">
            <span className="text-xl">{flagFor(meta.Circuit.Location.country)}</span>
            <MapPin className="w-3.5 h-3.5" />
            {meta.Circuit.circuitName} · {meta.Circuit.Location.locality}, {meta.Circuit.Location.country}
          </span>
        }
      >
        <div className="flex flex-col items-end gap-2">
          <Badge>Round {meta.round} of {meta.season}</Badge>
          <div className="f1-number text-sm text-[var(--muted)] flex items-center gap-2">
            <Clock className="w-3.5 h-3.5" />
            {raceTime ? `${formatDate(raceTime)} · ${formatTime(raceTime)} UTC` : formatDate(meta.date)}
          </div>
        </div>
      </PageHeader>

      <div className="px-4 md:px-8 py-8 max-w-[1500px] mx-auto space-y-8">
        {/* Headlines */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Stat
            label="Winner"
            accent={winnerTeam?.primary}
            value={winner ? <span className="flex items-center gap-2"><Trophy className="w-5 h-5 text-[#FFD700]" />{winner.Driver.familyName}</span> : isFuture ? "TBD" : "—"}
            hint={winner ? `${winner.Constructor.name} · ${winner.Time?.time ?? ""}` : null}
          />
          <Stat
            label="Pole Position"
            accent={poleSitter ? teamFor(poleSitter.Constructor.constructorId, poleSitter.Constructor.name).primary : undefined}
            value={poleSitter ? poleSitter.Driver.familyName : isFuture ? "TBD" : "—"}
            hint={poleSitter?.Q3 ? <span className="f1-number">{poleSitter.Q3}</span> : null}
          />
          <Stat
            label="Fastest Lap"
            accent={fastestLap ? teamFor(fastestLap.Constructor.constructorId, fastestLap.Constructor.name).primary : undefined}
            value={fastestLap ? fastestLap.Driver.familyName : "—"}
            hint={fastestLap?.FastestLap?.Time?.time ? <span className="f1-number"><Timer className="w-3 h-3 inline mr-1" />{fastestLap.FastestLap.Time.time}</span> : null}
          />
        </div>

        {/* Race Results */}
        {race?.Results && race.Results.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-black tracking-wider uppercase">Race Classification</h2>
              <Badge color="#e10600"><Flag className="w-2.5 h-2.5" /> Race</Badge>
            </div>
            <div className="panel overflow-hidden">
              <div className="grid grid-cols-[40px,1fr,60px,80px,90px,50px] md:grid-cols-[40px,1fr,1fr,60px,90px,110px,60px] gap-2 px-4 py-2.5 text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] border-b border-[var(--border)] bg-[var(--surface-2)]/40">
                <span>Pos</span>
                <span>Driver</span>
                <span className="hidden md:inline">Team</span>
                <span className="text-right">Grid</span>
                <span className="text-right">Laps</span>
                <span className="text-right">Time / Gap</span>
                <span className="text-right">Pts</span>
              </div>
              {race.Results.map((r) => {
                const team = teamFor(r.Constructor.constructorId, r.Constructor.name);
                const gridDelta = parseInt(r.grid, 10) - parseInt(r.position, 10);
                return (
                  <div
                    key={r.Driver.driverId}
                    className="grid grid-cols-[40px,1fr,60px,80px,90px,50px] md:grid-cols-[40px,1fr,1fr,60px,90px,110px,60px] gap-2 px-4 py-2.5 items-center border-b border-[var(--border)] last:border-0 hover:bg-white/[0.025] transition-colors"
                  >
                    <PositionPill position={r.position} size="sm" />
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-1 h-8 rounded-sm shrink-0" style={{ background: team.primary }} />
                      <div className="min-w-0">
                        <Link href={`/drivers/${r.Driver.driverId}`} className="font-semibold text-white text-sm truncate hover:text-gradient-red transition-colors block">
                          {r.Driver.givenName} {r.Driver.familyName}
                        </Link>
                        <div className="text-[10px] text-[var(--muted)] md:hidden truncate">{team.name}</div>
                      </div>
                    </div>
                    <span className="hidden md:inline text-xs text-[var(--muted)] truncate">{team.name}</span>
                    <span className="f1-number text-right text-xs tabular-nums">
                      {r.grid}
                      {gridDelta !== 0 && (
                        <span className={`ml-1 text-[10px] ${gridDelta > 0 ? "text-[var(--green)]" : "text-[var(--accent)]"}`}>
                          {gridDelta > 0 ? `+${gridDelta}` : gridDelta}
                        </span>
                      )}
                    </span>
                    <span className="f1-number text-right text-xs text-[var(--muted)] tabular-nums">{r.laps}</span>
                    <span className="f1-number text-right text-xs tabular-nums truncate">
                      {r.Time?.time ?? r.status}
                    </span>
                    <span className="f1-number text-right font-bold text-sm tabular-nums">{r.points}</span>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Sprint Results */}
        {sprint?.SprintResults && sprint.SprintResults.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-black tracking-wider uppercase">Sprint</h2>
              <Badge color="#FFD700">Sprint</Badge>
            </div>
            <div className="panel overflow-hidden">
              <div className="grid grid-cols-[40px,1fr,60px,60px] gap-2 px-4 py-2.5 text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] border-b border-[var(--border)] bg-[var(--surface-2)]/40">
                <span>Pos</span>
                <span>Driver</span>
                <span className="text-right">Laps</span>
                <span className="text-right">Pts</span>
              </div>
              {sprint.SprintResults.map((r) => {
                const team = teamFor(r.Constructor.constructorId, r.Constructor.name);
                return (
                  <div
                    key={r.Driver.driverId}
                    className="grid grid-cols-[40px,1fr,60px,60px] gap-2 px-4 py-2.5 items-center border-b border-[var(--border)] last:border-0"
                  >
                    <PositionPill position={r.position} size="sm" />
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-1 h-6 rounded-sm" style={{ background: team.primary }} />
                      <span className="text-sm text-white truncate">{r.Driver.givenName} {r.Driver.familyName}</span>
                    </div>
                    <span className="f1-number text-right text-xs text-[var(--muted)] tabular-nums">{r.laps}</span>
                    <span className="f1-number text-right font-bold text-sm tabular-nums">{r.points}</span>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Qualifying Results */}
        {quali?.QualifyingResults && quali.QualifyingResults.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-black tracking-wider uppercase">Qualifying</h2>
              <Badge>Saturday</Badge>
            </div>
            <div className="panel overflow-hidden">
              <div className="grid grid-cols-[40px,1fr,80px,80px,80px] gap-2 px-4 py-2.5 text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] border-b border-[var(--border)] bg-[var(--surface-2)]/40">
                <span>Pos</span>
                <span>Driver</span>
                <span className="text-right">Q1</span>
                <span className="text-right">Q2</span>
                <span className="text-right">Q3</span>
              </div>
              {quali.QualifyingResults.map((r) => {
                const team = teamFor(r.Constructor.constructorId, r.Constructor.name);
                return (
                  <div
                    key={r.Driver.driverId}
                    className="grid grid-cols-[40px,1fr,80px,80px,80px] gap-2 px-4 py-2.5 items-center border-b border-[var(--border)] last:border-0"
                  >
                    <PositionPill position={r.position} size="sm" />
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-1 h-6 rounded-sm" style={{ background: team.primary }} />
                      <span className="text-sm text-white truncate">{r.Driver.givenName} {r.Driver.familyName}</span>
                    </div>
                    <span className="f1-number text-right text-xs tabular-nums text-[var(--muted)]">{r.Q1 ?? "—"}</span>
                    <span className="f1-number text-right text-xs tabular-nums text-[var(--muted)]">{r.Q2 ?? "—"}</span>
                    <span className="f1-number text-right text-xs tabular-nums font-bold">{r.Q3 ?? "—"}</span>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {!race?.Results && !quali?.QualifyingResults && !sprint?.SprintResults && (
          <div className="panel p-12 text-center">
            <div className="text-lg font-bold text-white mb-2">Results pending</div>
            <p className="text-sm text-[var(--muted)]">
              Check back after the sessions have run — full data will appear here automatically.
            </p>
          </div>
        )}
      </div>
    </>
  );
}
