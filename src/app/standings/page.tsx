import Link from "next/link";
import { getDriverStandings, getConstructorStandings } from "@/lib/api";
import { getDriverMediaBulk } from "@/lib/images";
import { teamFor, flagFor } from "@/lib/teams";
import { PageHeader } from "@/components/ui/section";
import { PositionPill } from "@/components/ui/position-pill";
import { Badge } from "@/components/ui/badge";
import { DriverAvatar } from "@/components/ui/driver-avatar";
import { TeamBadge } from "@/components/ui/team-badge";

export const revalidate = 300;

export default async function StandingsPage() {
  const [drv, con] = await Promise.all([getDriverStandings(), getConstructorStandings()]);
  const media = await getDriverMediaBulk(
    drv?.DriverStandings?.map((s) => s.Driver.driverId) ?? [],
  ).catch(() => ({} as Record<string, null>));

  const drvLeader = drv?.DriverStandings?.[0];
  const conLeader = con?.ConstructorStandings?.[0];
  const drvLeaderPts = drvLeader ? parseFloat(drvLeader.points) : 0;
  const conLeaderPts = conLeader ? parseFloat(conLeader.points) : 0;

  return (
    <>
      <PageHeader
        eyebrow={`Round ${drv?.round ?? "—"} of ${drv?.season ?? new Date().getFullYear()}`}
        title="Championship Standings"
        description="Real-time gap to the front of the field for both drivers and constructors."
      />

      <div className="px-4 md:px-8 py-8 max-w-[1500px] mx-auto grid lg:grid-cols-2 gap-8">
        {/* Drivers */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-black tracking-wider uppercase">Drivers</h2>
            <Badge color="#e10600">{drv?.DriverStandings?.length ?? 0} Drivers</Badge>
          </div>
          <div className="panel overflow-hidden">
            <div className="grid grid-cols-[40px,1fr,90px,60px,60px] gap-3 px-4 py-2.5 text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] border-b border-[var(--border)] bg-[var(--surface-2)]/40">
              <span>Pos</span>
              <span>Driver / Team</span>
              <span className="text-right">Points</span>
              <span className="text-right">Wins</span>
              <span className="text-right">Gap</span>
            </div>
            {drv?.DriverStandings?.map((s) => {
              const team = teamFor(s.Constructors[0]?.constructorId, s.Constructors[0]?.name);
              const m = media[s.Driver.driverId];
              const pts = parseFloat(s.points);
              const gap = drvLeaderPts - pts;
              const pct = drvLeaderPts > 0 ? (pts / drvLeaderPts) * 100 : 0;
              return (
                <Link
                  key={s.Driver.driverId}
                  href={`/drivers/${s.Driver.driverId}`}
                  className="grid grid-cols-[40px,1fr,90px,60px,60px] gap-3 px-4 py-3 items-center border-b border-[var(--border)] last:border-0 hover:bg-white/[0.025] transition-colors relative group"
                >
                  <div
                    className="absolute left-0 bottom-0 h-[2px] opacity-30 group-hover:opacity-100 transition-opacity"
                    style={{ width: `${pct}%`, background: team.primary }}
                  />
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
                      <div className="text-[10px] text-[var(--muted)] flex items-center gap-1.5">
                        <span>{flagFor(s.Driver.nationality)}</span>
                        <span className="truncate">{team.name}</span>
                      </div>
                    </div>
                  </div>
                  <span className="f1-number text-right font-bold text-white tabular-nums">{s.points}</span>
                  <span className="f1-number text-right text-[var(--muted)] tabular-nums">{s.wins}</span>
                  <span className="f1-number text-right text-xs tabular-nums" style={{ color: gap === 0 ? team.primary : "var(--muted)" }}>
                    {gap === 0 ? "LEADER" : `-${gap}`}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Constructors */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-black tracking-wider uppercase">Constructors</h2>
            <Badge color="#FFD700">{con?.ConstructorStandings?.length ?? 0} Teams</Badge>
          </div>
          <div className="panel overflow-hidden">
            <div className="grid grid-cols-[40px,1fr,90px,60px] gap-3 px-4 py-2.5 text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] border-b border-[var(--border)] bg-[var(--surface-2)]/40">
              <span>Pos</span>
              <span>Team</span>
              <span className="text-right">Points</span>
              <span className="text-right">Wins</span>
            </div>
            {con?.ConstructorStandings?.map((s) => {
              const team = teamFor(s.Constructor.constructorId, s.Constructor.name);
              const pts = parseFloat(s.points);
              const pct = conLeaderPts > 0 ? (pts / conLeaderPts) * 100 : 0;
              return (
                <div
                  key={s.Constructor.constructorId}
                  className="grid grid-cols-[40px,1fr,90px,60px] gap-3 px-4 py-3 items-center border-b border-[var(--border)] last:border-0 hover:bg-white/[0.025] transition-colors relative"
                >
                  <div
                    className="absolute left-0 bottom-0 h-[2px] opacity-50"
                    style={{ width: `${pct}%`, background: team.primary }}
                  />
                  <PositionPill position={s.position} size="sm" />
                  <div className="flex items-center gap-3 min-w-0">
                    <TeamBadge constructorId={s.Constructor.constructorId} name={s.Constructor.name} size="sm" />
                    <div className="min-w-0">
                      <div className="font-semibold text-white text-sm truncate">{s.Constructor.name}</div>
                      <div className="text-[10px] text-[var(--muted)] flex items-center gap-1.5">
                        <span>{flagFor(s.Constructor.nationality)}</span>
                        <span>{s.Constructor.nationality}</span>
                      </div>
                    </div>
                  </div>
                  <span className="f1-number text-right font-bold text-white tabular-nums">{s.points}</span>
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
