import { getDriverStandings, getLastRaceResults, getCurrentSchedule } from "@/lib/api";
import { teamFor, flagFor } from "@/lib/teams";
import { sessionISO } from "@/lib/utils";

export async function Ticker() {
  const [standingsList, last, schedule] = await Promise.all([
    getDriverStandings().catch(() => null),
    getLastRaceResults().catch(() => null),
    getCurrentSchedule().catch(() => [] as Awaited<ReturnType<typeof getCurrentSchedule>>),
  ]);

  const items: { label: string; value: string; color?: string }[] = [];

  const top3 = standingsList?.DriverStandings?.slice(0, 5) ?? [];
  top3.forEach((s, i) => {
    const team = teamFor(s.Constructors[0]?.constructorId, s.Constructors[0]?.name);
    items.push({
      label: `P${i + 1} ${s.Driver.code ?? s.Driver.familyName.slice(0, 3).toUpperCase()}`,
      value: `${s.points} PTS`,
      color: team.primary,
    });
  });

  if (last?.Results) {
    const w = last.Results[0];
    if (w) {
      items.push({
        label: `🏆 ${last.raceName.replace(" Grand Prix", " GP")}`,
        value: `${w.Driver.code ?? w.Driver.familyName} WIN`,
        color: teamFor(w.Constructor.constructorId, w.Constructor.name).primary,
      });
    }
  }

  const now = Date.now();
  const next = schedule.find((r) => {
    const iso = sessionISO(r.date, r.time);
    return iso ? new Date(iso).getTime() > now : false;
  });
  if (next) {
    items.push({
      label: `${flagFor(next.Circuit.Location.country)} NEXT`,
      value: `${next.raceName.replace(" Grand Prix", " GP")} · Rd ${next.round}`,
    });
  }

  if (!items.length) return null;

  const rendered = items.map((it, i) => (
    <div key={i} className="inline-flex items-center gap-2 px-5 shrink-0">
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: it.color || "var(--muted)" }} />
      <span className="text-[11px] uppercase tracking-[0.2em] text-[var(--muted)]">{it.label}</span>
      <span className="f1-number text-[12px] font-semibold text-white">{it.value}</span>
    </div>
  ));

  return (
    <div className="border-b border-[var(--border)] bg-[var(--surface-2)]/40 overflow-hidden">
      <div className="flex items-center">
        <div className="shrink-0 flex items-center gap-2 px-4 py-2 border-r border-[var(--border)] bg-[var(--accent)]/20">
          <span className="relative flex h-2 w-2">
            <span className="absolute inset-0 rounded-full bg-[var(--accent)] opacity-70 pulse-dot" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--accent)]" />
          </span>
          <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-white">Live Feed</span>
        </div>
        <div className="flex-1 overflow-hidden">
          <div className="flex whitespace-nowrap marquee py-2">
            <div className="flex">{rendered}</div>
            <div className="flex" aria-hidden>{rendered}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
