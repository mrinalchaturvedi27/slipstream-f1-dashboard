import { PageHeader } from "@/components/ui/section";
import { Badge } from "@/components/ui/badge";
import { Stat } from "@/components/ui/stat";
import { PositionPill } from "@/components/ui/position-pill";
import { sidecar } from "@/lib/sidecar";
import { getCurrentSchedule } from "@/lib/api";
import { teamFor, flagFor } from "@/lib/teams";
import { Countdown } from "@/components/ui/countdown";
import { formatDate, formatTime, parseSessionDate } from "@/lib/utils";
import { Radio, AlertTriangle, Wind, Droplets, Thermometer, Activity } from "lucide-react";

export const revalidate = 15;

export default async function LivePage() {
  const available = await sidecar.available();
  const [status, latest, schedule] = await Promise.all([
    available ? sidecar.liveStatus().catch(() => null) : null,
    available ? sidecar.latestSession().catch(() => null) : null,
    getCurrentSchedule().catch(() => []),
  ]);

  const now = Date.now();
  const nextRace = schedule.find((r) => {
    const t = parseSessionDate(r.date, r.time);
    return t && t.getTime() > now;
  });
  const nextSession = (() => {
    if (!nextRace) return null;
    const cands: { name: string; iso: string }[] = [];
    const push = (name: string, s?: { date: string; time?: string }) => {
      if (s?.date) cands.push({ name, iso: `${s.date}T${s.time ?? "00:00:00"}Z` });
    };
    push("Practice 1", nextRace.FirstPractice);
    push("Practice 2", nextRace.SecondPractice);
    push("Practice 3", nextRace.ThirdPractice);
    push("Sprint Quali", nextRace.SprintQualifying);
    push("Sprint", nextRace.Sprint);
    push("Qualifying", nextRace.Qualifying);
    push("Race", { date: nextRace.date, time: nextRace.time });
    const future = cands
      .map((c) => ({ ...c, t: new Date(c.iso).getTime() }))
      .filter((c) => c.t > now)
      .sort((a, b) => a.t - b.t);
    return future[0] ?? null;
  })();

  const isLive = !!status?.live;
  const weatherLast = latest?.weather?.[latest.weather.length - 1] as Record<string, unknown> | undefined;

  return (
    <>
      <PageHeader
        eyebrow={isLive ? <span className="text-[var(--accent)]">● LIVE NOW</span> : "Live Timing"}
        title={isLive ? (status?.event || "Active Session") : "Live Timing Room"}
        description={
          isLive
            ? `${status?.session?.replace("Date", "") ?? "Session"} in progress. Data streaming from FastF1 live feed.`
            : latest?.event_name
            ? `No session currently live. Showing latest completed session: ${latest.event_name} · ${latest.session_name}.`
            : "No session currently live. Live data will appear here during practice, qualifying, and race sessions."
        }
      >
        <div className="flex items-center gap-3 flex-wrap">
          <Badge color={available ? "#37d67a" : "#e10600"}>
            <span className="relative flex h-1.5 w-1.5 mr-1">
              <span className={`absolute inset-0 rounded-full ${available ? "bg-[#37d67a]" : "bg-[#e10600]"} opacity-70 pulse-dot`} />
              <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${available ? "bg-[#37d67a]" : "bg-[#e10600]"}`} />
            </span>
            Sidecar {available ? "Online" : "Offline"}
          </Badge>
          {isLive && <Badge color="#e10600">● Live</Badge>}
          {status?.recorder?.running && (
            <Badge color="#FFD700">Recording · {status.recorder.messages_captured} msgs</Badge>
          )}
        </div>
      </PageHeader>

      <div className="px-4 md:px-8 py-8 max-w-[1500px] mx-auto space-y-8">
        {!available && (
          <div className="panel p-6 border-[var(--accent)]/40">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-[var(--accent)] shrink-0 mt-0.5" />
              <div className="space-y-2 flex-1">
                <h3 className="font-bold text-white">FastF1 sidecar not running</h3>
                <p className="text-sm text-[var(--muted)]">
                  The Python sidecar (FastF1) powers this page. Start it with:
                </p>
                <pre className="bg-[var(--background)] border border-[var(--border)] rounded-md p-3 text-xs f1-number overflow-x-auto">
                  <code>cd sidecar && pip install -r requirements.txt && uvicorn main:app --port 8000</code>
                </pre>
                <p className="text-xs text-[var(--muted)]">
                  See <code className="text-white">sidecar/README.md</code> for details.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Next session countdown */}
        {nextSession && (
          <section className="panel p-5 md:p-6 relative overflow-hidden">
            <div className="checker absolute inset-0 opacity-[0.04]" />
            <div className="relative grid md:grid-cols-[1fr,auto] gap-4 items-center">
              <div>
                <div className="text-[10px] uppercase tracking-[0.25em] text-[var(--muted)] mb-1">
                  Next live session
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-2xl">{flagFor(nextRace!.Circuit.Location.country)}</span>
                  <div>
                    <div className="font-[family-name:var(--font-display)] text-xl md:text-2xl font-black text-white">
                      {nextRace!.raceName} · {nextSession.name}
                    </div>
                    <div className="text-xs text-[var(--muted)] f1-number">
                      {formatDate(nextSession.iso)} · {formatTime(nextSession.iso)} UTC
                    </div>
                  </div>
                </div>
              </div>
              <Countdown targetISO={nextSession.iso} />
            </div>
          </section>
        )}

        {/* Weather */}
        {weatherLast && (
          <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Stat
              label="Air Temp"
              accent="#FF8000"
              value={<><Thermometer className="w-4 h-4 inline mr-1" />{String(weatherLast.AirTemp ?? "—")}<span className="text-lg text-[var(--muted)]">°C</span></>}
            />
            <Stat
              label="Track Temp"
              accent="#E80020"
              value={<><Activity className="w-4 h-4 inline mr-1" />{String(weatherLast.TrackTemp ?? "—")}<span className="text-lg text-[var(--muted)]">°C</span></>}
            />
            <Stat
              label="Humidity"
              accent="#64C4FF"
              value={<><Droplets className="w-4 h-4 inline mr-1" />{String(weatherLast.Humidity ?? "—")}<span className="text-lg text-[var(--muted)]">%</span></>}
            />
            <Stat
              label="Wind"
              accent="#27F4D2"
              value={<><Wind className="w-4 h-4 inline mr-1" />{String(weatherLast.WindSpeed ?? "—")}<span className="text-lg text-[var(--muted)]">m/s</span></>}
            />
          </section>
        )}

        {/* Results / Timing */}
        {latest?.results && latest.results.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-black tracking-wider uppercase">
                {isLive ? "Live Classification" : `Latest Session · ${latest.session_name}`}
              </h2>
              <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                <Radio className="w-3.5 h-3.5" />
                <span className="f1-number">{latest.results.length} drivers</span>
              </div>
            </div>
            <div className="panel overflow-hidden">
              <div className="grid grid-cols-[40px,1fr,80px,80px,80px] gap-2 px-4 py-2 text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] border-b border-[var(--border)] bg-[var(--surface-2)]/40">
                <span>Pos</span>
                <span>Driver</span>
                <span className="text-right">Time / Gap</span>
                <span className="text-right">Laps</span>
                <span className="text-right">Status</span>
              </div>
              {latest.results.slice(0, 24).map((row, i) => {
                const pos = String(row.Position ?? row.ClassifiedPosition ?? i + 1);
                const code = String(row.Abbreviation ?? row.BroadcastName ?? "");
                const firstName = String(row.FirstName ?? "");
                const lastName = String(row.LastName ?? row.FullName ?? code);
                const teamName = String(row.TeamName ?? "");
                const t = teamFor(undefined, teamName);
                const time = String(row.Time ?? row.Status ?? row.Q3 ?? row.Q2 ?? row.Q1 ?? "—");
                const laps = row.Laps !== undefined ? String(row.Laps) : "—";
                const status = String(row.Status ?? row.GridPosition ?? "");
                return (
                  <div
                    key={`${pos}-${code}-${i}`}
                    className="grid grid-cols-[40px,1fr,80px,80px,80px] gap-2 px-4 py-2.5 items-center border-b border-[var(--border)] last:border-0 hover:bg-white/[0.025] transition-colors"
                  >
                    <PositionPill position={pos} size="sm" />
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-1 h-7 rounded-sm shrink-0" style={{ background: t.primary }} />
                      <div className="min-w-0">
                        <div className="text-sm text-white truncate">
                          {firstName} {lastName}
                        </div>
                        <div className="text-[10px] text-[var(--muted)] truncate">{teamName}</div>
                      </div>
                    </div>
                    <span className="f1-number text-right text-xs tabular-nums truncate">{time}</span>
                    <span className="f1-number text-right text-xs text-[var(--muted)] tabular-nums">{laps}</span>
                    <span className="text-[10px] text-[var(--muted)] text-right uppercase truncate">{status}</span>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Race control messages */}
        {latest?.messages && latest.messages.length > 0 && (
          <section>
            <h2 className="font-[family-name:var(--font-display)] text-lg font-black tracking-wider uppercase mb-3">Race Control</h2>
            <div className="panel overflow-hidden max-h-[360px] overflow-y-auto">
              {latest.messages.slice().reverse().slice(0, 30).map((m, i) => {
                const time = String(m.Time ?? m.Utc ?? "");
                const category = String(m.Category ?? "").toUpperCase();
                const message = String(m.Message ?? "");
                const colorMap: Record<string, string> = {
                  FLAG: "#FFD700",
                  SAFETYCAR: "#FFD700",
                  DRS: "#27F4D2",
                  OTHER: "#8a93a6",
                };
                const color = colorMap[category] ?? "#8a93a6";
                return (
                  <div
                    key={i}
                    className="grid grid-cols-[80px,100px,1fr] gap-2 px-4 py-2.5 border-b border-[var(--border)] last:border-0 text-xs"
                  >
                    <span className="f1-number text-[var(--muted)] tabular-nums">{time.slice(0, 19).replace("T", " ")}</span>
                    <Badge color={color}>{category || "info"}</Badge>
                    <span className="text-white">{message}</span>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {!latest && available && (
          <div className="panel p-12 text-center">
            <Radio className="w-10 h-10 text-[var(--muted)] mx-auto mb-3" />
            <div className="text-lg font-bold text-white mb-2">Idle</div>
            <p className="text-sm text-[var(--muted)]">
              The sidecar is online but FastF1 couldn't load a recent session. During a race weekend
              this page will populate automatically.
            </p>
          </div>
        )}
      </div>
    </>
  );
}
