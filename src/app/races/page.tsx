import Link from "next/link";
import { getCurrentSchedule } from "@/lib/api";
import { flagFor } from "@/lib/teams";
import { PageHeader } from "@/components/ui/section";
import { Badge } from "@/components/ui/badge";
import { formatDate, parseSessionDate } from "@/lib/utils";
import { ChevronRight, Zap } from "lucide-react";

export const revalidate = 600;

export default async function RacesPage() {
  const schedule = await getCurrentSchedule();
  const now = Date.now();

  const completed = schedule.filter((r) => {
    const t = parseSessionDate(r.date, r.time);
    return t && t.getTime() < now;
  });
  const upcoming = schedule.filter((r) => {
    const t = parseSessionDate(r.date, r.time);
    return t && t.getTime() >= now;
  });

  return (
    <>
      <PageHeader
        eyebrow="Race Center"
        title="Every Round, Every Result"
        description="Jump into any race of the season to view qualifying, sprint, and race results."
      />

      <div className="px-4 md:px-8 py-8 max-w-[1500px] mx-auto space-y-10">
        {completed.length > 0 && (
          <section>
            <h2 className="font-[family-name:var(--font-display)] text-lg font-black tracking-wider uppercase mb-4">
              Completed · {completed.length}
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {completed.map((r) => (
                <Link
                  key={`${r.season}-${r.round}`}
                  href={`/races/${r.season}/${r.round}`}
                  className="group panel p-4 hover:border-white/20 transition-colors relative overflow-hidden"
                >
                  <div className="checker absolute inset-0 opacity-[0.05]" />
                  <div className="relative">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{flagFor(r.Circuit.Location.country)}</span>
                        <Badge>R{r.round}</Badge>
                      </div>
                      {r.Sprint && <Badge color="#FFD700"><Zap className="w-2.5 h-2.5" />Sprint</Badge>}
                    </div>
                    <div className="font-bold text-white truncate group-hover:text-gradient-red transition-colors">
                      {r.raceName}
                    </div>
                    <div className="text-[11px] text-[var(--muted)] mt-1 truncate">
                      {r.Circuit.circuitName}
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-[11px] text-[var(--muted)] f1-number">{formatDate(r.date)}</span>
                      <ChevronRight className="w-4 h-4 text-[var(--muted)] group-hover:translate-x-1 group-hover:text-white transition-all" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {upcoming.length > 0 && (
          <section>
            <h2 className="font-[family-name:var(--font-display)] text-lg font-black tracking-wider uppercase mb-4">
              Upcoming · {upcoming.length}
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {upcoming.map((r, i) => (
                <Link
                  key={`${r.season}-${r.round}`}
                  href={`/races/${r.season}/${r.round}`}
                  className={`group panel p-4 hover:border-white/20 transition-colors relative overflow-hidden ${i === 0 ? "border-[var(--accent)]/40" : ""}`}
                >
                  {i === 0 && <div className="absolute top-0 left-0 right-0 h-[2px] bg-[var(--accent)]" />}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{flagFor(r.Circuit.Location.country)}</span>
                      <Badge color={i === 0 ? "#e10600" : undefined}>{i === 0 ? "Next" : `R${r.round}`}</Badge>
                    </div>
                    {r.Sprint && <Badge color="#FFD700"><Zap className="w-2.5 h-2.5" />Sprint</Badge>}
                  </div>
                  <div className="font-bold text-white truncate">
                    {r.raceName}
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-1 truncate">{r.Circuit.circuitName}</div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-[11px] text-[var(--muted)] f1-number">{formatDate(r.date)}</span>
                    <ChevronRight className="w-4 h-4 text-[var(--muted)] group-hover:translate-x-1 group-hover:text-white transition-all" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
