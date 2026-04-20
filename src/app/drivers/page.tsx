import Link from "next/link";
import { getDriverStandings } from "@/lib/api";
import { getDriverMediaBulk } from "@/lib/images";
import { teamFor, flagFor } from "@/lib/teams";
import { PageHeader } from "@/components/ui/section";
import { DriverAvatar } from "@/components/ui/driver-avatar";

export const revalidate = 600;

export default async function DriversPage() {
  const standings = await getDriverStandings();
  const drivers = standings?.DriverStandings ?? [];
  const media = await getDriverMediaBulk(drivers.map((s) => s.Driver.driverId));

  return (
    <>
      <PageHeader
        eyebrow={`Season ${standings?.season ?? new Date().getFullYear()}`}
        title="The Grid"
        description={`${drivers.length} drivers competing for the World Championship.`}
      />

      <div className="px-4 md:px-8 py-8 max-w-[1500px] mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {drivers.map((s) => {
            const team = teamFor(s.Constructors[0]?.constructorId, s.Constructors[0]?.name);
            const m = media[s.Driver.driverId];
            const acc = m?.teamColour || team.primary;
            return (
              <Link
                key={s.Driver.driverId}
                href={`/drivers/${s.Driver.driverId}`}
                className="group relative panel overflow-hidden hover:border-white/20 transition-all"
              >
                {/* Hero band with portrait + giant number */}
                <div
                  className="relative h-40 overflow-hidden border-b border-[var(--border)]"
                  style={{
                    background: `linear-gradient(135deg, ${acc}33 0%, ${team.secondary}ee 70%, #0a0c10 100%)`,
                  }}
                >
                  <div className="absolute inset-0 racing-stripe opacity-30" />
                  <div
                    className="absolute -top-4 -left-4 w-32 h-32 rounded-full opacity-40 blur-2xl"
                    style={{ background: acc }}
                  />

                  {/* Giant number backdrop */}
                  <div
                    className="absolute right-2 top-0 font-[family-name:var(--font-display)] text-[140px] leading-none font-black opacity-20 select-none"
                    style={{ color: acc }}
                  >
                    {s.Driver.permanentNumber ?? s.position}
                  </div>

                  {/* Portrait */}
                  <div className="absolute bottom-0 left-4 translate-y-1/4">
                    <DriverAvatar
                      src={m?.headshot}
                      initials={m?.acronym || s.Driver.code || s.Driver.familyName.slice(0, 3)}
                      number={s.Driver.permanentNumber ?? null}
                      color={acc}
                      size="lg"
                    />
                  </div>

                  {/* Position badge */}
                  <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2 py-1 rounded-md bg-black/40 backdrop-blur border border-white/10">
                    <span className="text-[9px] uppercase tracking-[0.2em] text-[var(--muted)]">Pos</span>
                    <span className="f1-number text-sm font-black">{s.position}</span>
                  </div>
                </div>

                <div className="pt-12 pb-4 px-4">
                  <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)]">
                    {s.Driver.givenName}
                  </div>
                  <div className="font-[family-name:var(--font-display)] font-black text-xl text-white tracking-tight truncate">
                    {s.Driver.familyName}
                  </div>
                  <div className="text-[11px] text-[var(--muted)] flex items-center gap-1.5 mt-1">
                    <span>{flagFor(s.Driver.nationality)}</span>
                    <span className="truncate">{team.name}</span>
                  </div>

                  <div className="mt-3 pt-3 border-t border-[var(--border)] grid grid-cols-3 gap-2">
                    <div>
                      <div className="text-[9px] uppercase tracking-[0.2em] text-[var(--muted)]">Pts</div>
                      <div className="f1-number font-bold text-sm text-white">{s.points}</div>
                    </div>
                    <div>
                      <div className="text-[9px] uppercase tracking-[0.2em] text-[var(--muted)]">Wins</div>
                      <div className="f1-number font-bold text-sm" style={{ color: acc }}>
                        {s.wins}
                      </div>
                    </div>
                    <div>
                      <div className="text-[9px] uppercase tracking-[0.2em] text-[var(--muted)]">No.</div>
                      <div className="f1-number font-bold text-sm text-white">
                        {s.Driver.permanentNumber ?? "—"}
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
}
