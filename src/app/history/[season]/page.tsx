import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getSeasonSchedule,
  getDriverStandings,
  getConstructorStandings,
  getSeasonChampion,
} from "@/lib/api";
import { teamFor, flagFor } from "@/lib/teams";
import { PageHeader } from "@/components/ui/section";
import { Stat } from "@/components/ui/stat";
import { PositionPill } from "@/components/ui/position-pill";
import { formatDate } from "@/lib/utils";
import { ArrowLeft, Trophy, Crown, Flag } from "lucide-react";

export const revalidate = 86400;

export default async function HistoricalSeason({
  params,
}: {
  params: Promise<{ season: string }>;
}) {
  const { season } = await params;
  const yr = parseInt(season, 10);
  if (isNaN(yr)) notFound();

  const [schedule, drvStandings, conStandings, champion] = await Promise.all([
    getSeasonSchedule(season).catch(() => []),
    getDriverStandings(season).catch(() => null),
    getConstructorStandings(season).catch(() => null),
    getSeasonChampion(season).catch(() => null),
  ]);

  if (!schedule.length && !drvStandings) notFound();

  const championTeam = champion
    ? teamFor(champion.Constructors[0]?.constructorId, champion.Constructors[0]?.name)
    : null;
  const conChampion = conStandings?.ConstructorStandings?.[0];
  const conChampionTeam = conChampion ? teamFor(conChampion.Constructor.constructorId, conChampion.Constructor.name) : null;

  return (
    <>
      <PageHeader
        eyebrow={
          <Link href="/history" className="hover:text-white inline-flex items-center gap-1">
            <ArrowLeft className="w-3 h-3" /> History
          </Link>
        }
        title={`${season} Season`}
        description={`${schedule.length} rounds contested across the globe.`}
      >
        {champion && (
          <div className="panel p-4 flex items-center gap-3">
            <Crown className="w-6 h-6 text-[#FFD700]" />
            <div>
              <div className="text-[10px] uppercase tracking-[0.25em] text-[var(--muted)]">World Champion</div>
              <div className="font-bold text-white">{champion.Driver.givenName} {champion.Driver.familyName}</div>
              <div className="text-[11px] text-[var(--muted)] f1-number">
                {champion.points} pts · {champion.wins} wins
              </div>
            </div>
          </div>
        )}
      </PageHeader>

      <div className="px-4 md:px-8 py-8 max-w-[1500px] mx-auto space-y-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Stat
            label="Drivers' Champion"
            accent={championTeam?.primary}
            value={champion ? champion.Driver.familyName : "—"}
            hint={champion ? `${flagFor(champion.Driver.nationality)} ${champion.Constructors[0]?.name ?? ""}` : null}
          />
          <Stat
            label="Constructors' Champion"
            accent={conChampionTeam?.primary}
            value={conChampion?.Constructor.name ?? "—"}
            hint={conChampion ? <span className="f1-number">{conChampion.points} pts</span> : null}
          />
          <Stat
            label="Rounds"
            value={schedule.length.toString()}
            hint={<><Flag className="w-3 h-3 inline mr-1" />Championship races</>}
          />
          <Stat
            label="Different Winners"
            value={new Set(schedule.map(() => "")).size.toString()}
            hint="Unique race winners"
          />
        </div>

        <div className="grid lg:grid-cols-[1fr,1.3fr] gap-6">
          <section>
            <h2 className="font-[family-name:var(--font-display)] text-lg font-black tracking-wider uppercase mb-3">Drivers' Championship</h2>
            <div className="panel overflow-hidden max-h-[520px] overflow-y-auto">
              <div className="grid grid-cols-[40px,1fr,60px,50px] gap-2 px-4 py-2 text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] border-b border-[var(--border)] bg-[var(--surface-2)]/40 sticky top-0 backdrop-blur z-10">
                <span>Pos</span>
                <span>Driver</span>
                <span className="text-right">Pts</span>
                <span className="text-right">W</span>
              </div>
              {drvStandings?.DriverStandings?.map((s) => {
                const t = teamFor(s.Constructors[0]?.constructorId, s.Constructors[0]?.name);
                return (
                  <Link
                    key={s.Driver.driverId}
                    href={`/drivers/${s.Driver.driverId}`}
                    className="grid grid-cols-[40px,1fr,60px,50px] gap-2 px-4 py-2.5 items-center border-b border-[var(--border)] last:border-0 hover:bg-white/[0.025] transition-colors"
                  >
                    <PositionPill position={s.position} size="sm" />
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-1 h-6 rounded-sm" style={{ background: t.primary }} />
                      <div className="min-w-0">
                        <div className="text-sm text-white truncate">
                          {s.Driver.givenName} {s.Driver.familyName}
                        </div>
                        <div className="text-[10px] text-[var(--muted)] truncate">{t.name}</div>
                      </div>
                    </div>
                    <span className="f1-number text-right text-sm font-bold tabular-nums">{s.points}</span>
                    <span className="f1-number text-right text-xs text-[var(--muted)] tabular-nums">{s.wins}</span>
                  </Link>
                );
              })}
            </div>
          </section>

          <section>
            <h2 className="font-[family-name:var(--font-display)] text-lg font-black tracking-wider uppercase mb-3">Race Calendar</h2>
            <div className="panel overflow-hidden max-h-[520px] overflow-y-auto">
              {schedule.map((r) => (
                <Link
                  key={r.round}
                  href={`/races/${r.season}/${r.round}`}
                  className="grid grid-cols-[40px,1fr,auto] gap-3 px-4 py-3 items-center border-b border-[var(--border)] last:border-0 hover:bg-white/[0.025] transition-colors group"
                >
                  <div className="f1-number text-xs text-[var(--muted)] tabular-nums">R{r.round}</div>
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-lg">{flagFor(r.Circuit.Location.country)}</span>
                    <div className="min-w-0">
                      <div className="text-sm text-white truncate group-hover:text-gradient-red transition-colors">
                        {r.raceName.replace(" Grand Prix", " GP")}
                      </div>
                      <div className="text-[10px] text-[var(--muted)] truncate">{r.Circuit.circuitName}</div>
                    </div>
                  </div>
                  <div className="text-[11px] text-[var(--muted)] f1-number tabular-nums text-right">
                    {formatDate(r.date, { day: "2-digit", month: "short" })}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>

        <section>
          <h2 className="font-[family-name:var(--font-display)] text-lg font-black tracking-wider uppercase mb-3">Constructors' Championship</h2>
          <div className="panel overflow-hidden">
            <div className="grid grid-cols-[40px,1fr,90px,60px] gap-3 px-4 py-2 text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] border-b border-[var(--border)] bg-[var(--surface-2)]/40">
              <span>Pos</span>
              <span>Team</span>
              <span className="text-right">Points</span>
              <span className="text-right">Wins</span>
            </div>
            {conStandings?.ConstructorStandings?.map((s) => {
              const t = teamFor(s.Constructor.constructorId, s.Constructor.name);
              return (
                <div
                  key={s.Constructor.constructorId}
                  className="grid grid-cols-[40px,1fr,90px,60px] gap-3 px-4 py-2.5 items-center border-b border-[var(--border)] last:border-0"
                >
                  <PositionPill position={s.position} size="sm" />
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-1.5 h-7 rounded-sm" style={{ background: t.primary, boxShadow: `0 0 6px ${t.primary}88` }} />
                    <span className="text-sm font-semibold text-white truncate">{s.Constructor.name}</span>
                  </div>
                  <span className="f1-number text-right font-bold tabular-nums">{s.points}</span>
                  <span className="f1-number text-right text-[var(--muted)] tabular-nums">{s.wins}</span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
}
