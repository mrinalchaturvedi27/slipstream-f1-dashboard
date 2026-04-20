import Link from "next/link";
import { getSeasons } from "@/lib/api";
import { PageHeader } from "@/components/ui/section";
import { Badge } from "@/components/ui/badge";
import { ChevronRight } from "lucide-react";

export const revalidate = 86400;

const ERAS = [
  { label: "Modern Hybrid", from: 2014, accent: "#27F4D2" },
  { label: "V8 Era", from: 2006, to: 2013, accent: "#FF8000" },
  { label: "V10 Era", from: 1995, to: 2005, accent: "#E80020" },
  { label: "Turbo & Ground Effect", from: 1977, to: 1994, accent: "#FFD700" },
  { label: "Classic Era", from: 1950, to: 1976, accent: "#8a93a6" },
];

function eraOf(year: number) {
  return ERAS.find((e) => year >= e.from && (!e.to || year <= e.to));
}

export default async function HistoryPage() {
  const seasons = await getSeasons();
  const years = seasons
    .map((s) => parseInt(s.season, 10))
    .filter((y) => !isNaN(y))
    .sort((a, b) => b - a);

  const grouped = ERAS.map((era) => ({
    era,
    years: years.filter((y) => y >= era.from && (!era.to || y <= era.to)),
  })).filter((g) => g.years.length > 0);

  return (
    <>
      <PageHeader
        eyebrow={`${seasons.length} Seasons`}
        title="Historical Archive"
        description="Seven decades of Formula 1 — champions, circuits, and legendary battles, one season at a time."
      />

      <div className="px-4 md:px-8 py-8 max-w-[1500px] mx-auto space-y-10">
        {grouped.map(({ era, years: yrs }) => (
          <section key={era.label}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-1 h-6 rounded-sm" style={{ background: era.accent, boxShadow: `0 0 10px ${era.accent}88` }} />
              <h2 className="font-[family-name:var(--font-display)] text-xl font-black tracking-wider uppercase">
                {era.label}
              </h2>
              <Badge color={era.accent}>
                {era.from}{era.to ? `–${era.to}` : "–present"}
              </Badge>
              <span className="text-xs text-[var(--muted)] f1-number">{yrs.length} seasons</span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-10 gap-2">
              {yrs.map((y) => {
                const e = eraOf(y);
                return (
                  <Link
                    key={y}
                    href={`/history/${y}`}
                    className="group panel p-3 text-center hover:border-white/20 transition-all relative overflow-hidden"
                  >
                    <div
                      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ background: `radial-gradient(circle at center, ${e?.accent}22 0%, transparent 70%)` }}
                    />
                    <div className="relative">
                      <div className="f1-number font-bold text-sm tabular-nums text-white">{y}</div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
