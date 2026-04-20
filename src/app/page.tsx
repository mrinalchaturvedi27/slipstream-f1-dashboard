import Link from "next/link";
import {
  getCurrentSchedule,
  getDriverStandings,
  getConstructorStandings,
  getLastRaceResults,
} from "@/lib/api";
import { getDriverMediaBulk } from "@/lib/images";
import { teamFor, flagFor } from "@/lib/teams";
import { Countdown } from "@/components/ui/countdown";
import { Stat } from "@/components/ui/stat";
import { Section } from "@/components/ui/section";
import { TeamTag } from "@/components/ui/team-tag";
import { TeamBadge } from "@/components/ui/team-badge";
import { DriverAvatar } from "@/components/ui/driver-avatar";
import { PositionPill } from "@/components/ui/position-pill";
import { CircuitChip } from "@/components/ui/circuit-icon";
import { Badge } from "@/components/ui/badge";
import { ChevronRight, Clock, MapPin, Trophy, Zap } from "lucide-react";
import { formatDate, formatTime, parseSessionDate, sessionISO } from "@/lib/utils";

export const revalidate = 600;

export default async function Home() {
  const [schedule, drvStandings, conStandings, lastRace] = await Promise.all([
    getCurrentSchedule().catch(() => []),
    getDriverStandings().catch(() => null),
    getConstructorStandings().catch(() => null),
    getLastRaceResults().catch(() => null),
  ]);

  const driverIds = [
    ...(drvStandings?.DriverStandings?.slice(0, 10).map((s) => s.Driver.driverId) ?? []),
    ...(lastRace?.Results?.slice(0, 6).map((r) => r.Driver.driverId) ?? []),
  ];
  const media = await getDriverMediaBulk(driverIds).catch(() => ({} as Record<string, null>));

  const now = Date.now();
  const next = schedule.find((r) => {
    const t = parseSessionDate(r.date, r.time);
    return t && t.getTime() > now;
  });
  const lastDone = [...schedule].reverse().find((r) => {
    const t = parseSessionDate(r.date, r.time);
    return t && t.getTime() < now;
  });

  const completed = lastDone ? parseInt(lastDone.round, 10) : 0;
  const total = schedule.length;
  const seasonPct = total ? Math.round((completed / total) * 100) : 0;

  const champion = drvStandings?.DriverStandings?.[0];
  const championTeam = champion
    ? teamFor(champion.Constructors[0]?.constructorId, champion.Constructors[0]?.name)
    : null;

  const winner = lastRace?.Results?.[0];
  const winnerTeam = winner ? teamFor(winner.Constructor.constructorId, winner.Constructor.name) : null;

  return (
    <div className="px-4 md:px-8 py-6 md:py-8 space-y-8 max-w-[1500px] mx-auto">
      {next && (
        <section className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-gradient-to-br from-[var(--surface)] to-[var(--surface-2)]">
          <div className="absolute inset-0 grid-bg opacity-30" />
          <div
            className="absolute -top-24 -right-24 w-[400px] h-[400px] rounded-full opacity-25 blur-3xl"
            style={{ background: "var(--accent)" }}
          />
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[var(--accent)] to-transparent" />

          <div className="relative grid lg:grid-cols-[1.4fr,1fr] gap-6 p-6 md:p-10">
            <div className="space-y-5">
              <div className="flex items-center gap-3 flex-wrap">
                <Badge color="#e10600">Next Round</Badge>
                <Badge>Round {next.round} of {total}</Badge>
                {next.Sprint && <Badge color="#FFD700">Sprint Weekend</Badge>}
              </div>

              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-3xl md:text-4xl">{flagFor(next.Circuit.Location.country)}</span>
                  <span className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
                    {next.Circuit.Location.country}
                  </span>
                </div>
                <h1 className="font-[family-name:var(--font-display)] text-3xl md:text-5xl font-black tracking-tight text-gradient-silver">
                  {next.raceName}
                </h1>
                <div className="text-sm text-[var(--muted)] mt-2 flex items-center gap-2 flex-wrap">
                  <MapPin className="w-3.5 h-3.5" />
                  {next.Circuit.circuitName} · {next.Circuit.Location.locality}
                </div>
              </div>

              <Countdown targetISO={sessionISO(next.date, next.time)!} />

              <div className="flex gap-3 pt-1">
                <Link
                  href={`/races/${next.season}/${next.round}`}
                  className="inline-flex items-center gap-2 px-4 h-10 rounded-md bg-[var(--accent)] hover:bg-[var(--accent-2)] text-white text-sm font-bold uppercase tracking-wider transition-colors shadow-[0_4px_24px_rgba(225,6,0,0.4)]"
                >
                  Race Center <ChevronRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/schedule"
                  className="inline-flex items-center gap-2 px-4 h-10 rounded-md border border-[var(--border)] hover:border-white/30 text-sm font-medium uppercase tracking-wider transition-colors"
                >
                  Full Calendar
                </Link>
              </div>
            </div>

            <div className="panel p-5 self-start space-y-3">
              <div className="text-[10px] uppercase tracking-[0.3em] text-[var(--muted)] font-bold flex items-center gap-2">
                <Clock className="w-3 h-3" /> Session Schedule
              </div>
              {[
                { name: "Practice 1", s: next.FirstPractice },
                { name: "Practice 2", s: next.SecondPractice },
                { name: next.SprintQualifying ? "Sprint Quali" : "Practice 3", s: next.SprintQualifying ?? next.ThirdPractice },
                { name: "Sprint", s: next.Sprint },
                { name: "Qualifying", s: next.Qualifying },
                { name: "Race", s: { date: next.date, time: next.time } as { date: string; time?: string }, race: true },
              ]
                .filter((x) => x.s?.date)
                .map((row) => {
                  const t = parseSessionDate(row.s!.date, row.s!.time);
                  const future = t && t.getTime() > now;
                  return (
                    <div
                      key={row.name}
                      className={`flex items-center justify-between py-2 border-b border-[var(--border)] last:border-0 ${row.race ? "text-white" : ""}`}
                    >
                      <div className="flex items-center gap-2">
                        {row.race && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] shadow-[0_0_8px_var(--accent)]" />
                        )}
                        <span className={`text-xs ${row.race ? "font-bold" : "text-[var(--muted)]"}`}>
                          {row.name}
                        </span>
                      </div>
                      <div className="flex items-baseline gap-2 f1-number">
                        <span className={`text-sm tabular-nums ${future ? "text-white" : "text-[var(--muted)] line-through"}`}>
                          {t ? formatTime(t) : "—"}
                        </span>
                        <span className="text-[10px] text-[var(--muted)] tabular-nums">
                          {t ? formatDate(t, { day: "2-digit", month: "short" }) : ""}
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </section>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Stat
          label="Championship Leader"
          accent={championTeam?.primary}
          value={champion ? champion.Driver.familyName : "—"}
          hint={champion ? <span className="f1-number">{champion.points} PTS · {champion.wins} W</span> : null}
        />
        <Stat
          label="Constructor Leader"
          accent={teamFor(conStandings?.ConstructorStandings?.[0]?.Constructor.constructorId, conStandings?.ConstructorStandings?.[0]?.Constructor.name).primary}
          value={conStandings?.ConstructorStandings?.[0]?.Constructor.name ?? "—"}
          hint={conStandings?.ConstructorStandings?.[0] ? <span className="f1-number">{conStandings.ConstructorStandings[0].points} PTS</span> : null}
        />
        <Stat
          label="Last Race Winner"
          accent={winnerTeam?.primary}
          value={winner ? winner.Driver.familyName : "—"}
          hint={winner && lastRace ? <span>{flagFor(lastRace.Circuit.Location.country)} {lastRace.raceName.replace(" Grand Prix", " GP")}</span> : null}
        />
        <Stat
          label="Season Progress"
          value={<span>{completed}<span className="text-[var(--muted)]">/{total}</span></span>}
          hint={
            <div className="mt-2 h-1.5 bg-[var(--surface-2)] rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-2)] rounded-full" style={{ width: `${seasonPct}%` }} />
            </div>
          }
        />
      </div>

      <div className="grid lg:grid-cols-[1.2fr,1fr] gap-6">
        <Section title="Driver Championship" subtitle={`Standings after Round ${drvStandings?.round ?? "—"}`} action="View All" href="/standings">
          <div className="panel overflow-hidden">
            <div className="grid grid-cols-[40px,1fr,80px,60px] md:grid-cols-[40px,1fr,1fr,80px,60px] gap-3 px-4 py-2.5 text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] border-b border-[var(--border)] bg-[var(--surface-2)]/40">
              <span>Pos</span>
              <span>Driver</span>
              <span className="hidden md:inline">Team</span>
              <span className="text-right">Points</span>
              <span className="text-right">Wins</span>
            </div>
            {drvStandings?.DriverStandings?.slice(0, 10).map((s) => {
              const team = teamFor(s.Constructors[0]?.constructorId, s.Constructors[0]?.name);
              const m = media[s.Driver.driverId];
              return (
                <Link
                  key={s.Driver.driverId}
                  href={`/drivers/${s.Driver.driverId}`}
                  className="grid grid-cols-[40px,1fr,80px,60px] md:grid-cols-[40px,1fr,1fr,80px,60px] gap-3 px-4 py-3 items-center border-b border-[var(--border)] last:border-0 hover:bg-white/[0.025] transition-colors group"
                >
                  <PositionPill position={s.position} size="sm" />
                  <div className="flex items-center gap-3 min-w-0">
                    <DriverAvatar
                      src={m?.headshot}
                      initials={m?.acronym || s.Driver.code || s.Driver.familyName.slice(0, 3)}
                      color={m?.teamColour || team.primary}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="font-semibold text-white text-sm truncate">
                        {s.Driver.givenName} <span className="font-bold">{s.Driver.familyName}</span>
                      </div>
                      <div className="text-[10px] text-[var(--muted)] f1-number">
                        #{s.Driver.permanentNumber} · {flagFor(s.Driver.nationality)} {s.Driver.nationality}
                      </div>
                    </div>
                  </div>
                  <span className="hidden md:inline text-xs text-[var(--muted)] truncate">{team.name}</span>
                  <span className="f1-number text-right font-bold text-white tabular-nums">{s.points}</span>
                  <span className="f1-number text-right text-[var(--muted)] tabular-nums">{s.wins}</span>
                </Link>
              );
            })}
          </div>
        </Section>

        <Section
          title={lastRace ? "Last Race" : "Awaiting Lights Out"}
          subtitle={lastRace ? lastRace.raceName : ""}
          action={lastRace ? "Full Results" : undefined}
          href={lastRace ? `/races/${lastRace.season}/${lastRace.round}` : undefined}
        >
          {lastRace ? (
            <div className="panel overflow-hidden">
              <div
                className="px-5 py-4 border-b border-[var(--border)] flex items-center gap-3 relative overflow-hidden"
                style={{ background: winnerTeam ? `${winnerTeam.primary}11` : undefined }}
              >
                <Trophy className="w-5 h-5 text-[#FFD700]" />
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] uppercase tracking-[0.25em] text-[var(--muted)]">Winner</div>
                  <div className="font-bold text-white truncate">
                    {winner?.Driver.givenName} {winner?.Driver.familyName}
                  </div>
                </div>
                <CircuitChip country={lastRace.Circuit.Location.country} size="lg" />
              </div>
              <div>
                {lastRace.Results?.slice(0, 6).map((r) => {
                  const m = media[r.Driver.driverId];
                  const t = teamFor(r.Constructor.constructorId, r.Constructor.name);
                  return (
                    <div
                      key={r.Driver.driverId}
                      className="grid grid-cols-[36px,36px,1fr,auto] gap-3 px-4 py-2.5 items-center border-b border-[var(--border)] last:border-0"
                    >
                      <PositionPill position={r.position} size="sm" />
                      <DriverAvatar
                        src={m?.headshot}
                        initials={m?.acronym || r.Driver.code || r.Driver.familyName.slice(0, 3)}
                        color={m?.teamColour || t.primary}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-white truncate">
                          {r.Driver.givenName} {r.Driver.familyName}
                        </div>
                        <TeamTag constructorId={r.Constructor.constructorId} name={r.Constructor.name} />
                      </div>
                      <span className="f1-number text-xs tabular-nums text-[var(--muted)]">+{r.points} pts</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="panel p-6 text-center text-[var(--muted)] text-sm">
              The season is just getting started. The first lights will go out at {next ? next.raceName : "the opener"}.
            </div>
          )}
        </Section>
      </div>

      <div className="grid lg:grid-cols-[1fr,1.2fr] gap-6">
        <Section title="Constructors" subtitle="Current standings" action="Full Table" href="/standings">
          <div className="panel overflow-hidden">
            {conStandings?.ConstructorStandings?.slice(0, 10).map((s) => {
              const team = teamFor(s.Constructor.constructorId, s.Constructor.name);
              const max = parseFloat(conStandings.ConstructorStandings![0].points) || 1;
              const pct = (parseFloat(s.points) / max) * 100;
              return (
                <div key={s.Constructor.constructorId} className="px-4 py-3 border-b border-[var(--border)] last:border-0">
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <span className="f1-number text-[var(--muted)] w-5 text-xs">{s.position}</span>
                      <TeamBadge constructorId={s.Constructor.constructorId} name={s.Constructor.name} size="sm" />
                      <span className="text-sm font-semibold truncate">{s.Constructor.name}</span>
                    </div>
                    <span className="f1-number text-sm font-bold tabular-nums">{s.points}</span>
                  </div>
                  <div className="h-1 rounded-full bg-[var(--surface-2)] overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, background: team.primary }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Section>

        <Section title="Upcoming Rounds" subtitle="Next races on the calendar" action="See Schedule" href="/schedule">
          <div className="grid sm:grid-cols-2 gap-3">
            {schedule
              .filter((r) => {
                const t = parseSessionDate(r.date, r.time);
                return t && t.getTime() > now;
              })
              .slice(0, 4)
              .map((r) => (
                <Link
                  key={`${r.season}-${r.round}`}
                  href={`/races/${r.season}/${r.round}`}
                  className="panel p-4 hover:border-white/20 transition-colors group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{flagFor(r.Circuit.Location.country)}</span>
                      <Badge>R{r.round}</Badge>
                    </div>
                    {r.Sprint && (
                      <Badge color="#FFD700">
                        <Zap className="w-2.5 h-2.5" />
                        Sprint
                      </Badge>
                    )}
                  </div>
                  <div className="font-bold text-sm text-white truncate group-hover:text-gradient-red transition-colors">
                    {r.raceName.replace(" Grand Prix", " GP")}
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-1 truncate">
                    {r.Circuit.circuitName}
                  </div>
                  <div className="text-[11px] text-[var(--muted)] f1-number mt-2 tabular-nums">
                    {formatDate(r.date)}{r.time ? ` · ${formatTime(`${r.date}T${r.time}`)}` : ""}
                  </div>
                </Link>
              ))}
          </div>
        </Section>
      </div>
    </div>
  );
}
