import { getF1News } from "@/lib/news";
import { PageHeader } from "@/components/ui/section";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import { ExternalLink, Newspaper } from "lucide-react";

export const revalidate = 900;

export default async function NewsPage() {
  const items = await getF1News(40).catch(() => []);

  return (
    <>
      <PageHeader
        eyebrow="Live Bulletin"
        title="Paddock News"
        description="Latest headlines from Autosport and Motorsport.com, refreshed every 15 minutes."
      >
        <div className="inline-flex items-center gap-2 text-xs text-[var(--muted)]">
          <Newspaper className="w-4 h-4" />
          <span className="f1-number">{items.length} stories</span>
        </div>
      </PageHeader>

      <div className="px-4 md:px-8 py-8 max-w-[1400px] mx-auto">
        {items.length === 0 ? (
          <div className="panel p-12 text-center text-[var(--muted)]">
            Unable to reach news feeds right now. Try refreshing in a moment.
          </div>
        ) : (
          <div className="relative">
            <div className="absolute left-[7px] md:left-[11px] top-0 bottom-0 w-[2px] bg-gradient-to-b from-[var(--accent)] via-[var(--border)] to-transparent" />
            <div className="space-y-4">
              {items.map((n, i) => {
                const date = n.pubDate ? new Date(n.pubDate) : null;
                const rel = date && !isNaN(date.getTime())
                  ? formatDistanceToNow(date, { addSuffix: true })
                  : "";
                return (
                  <a
                    key={`${n.link}-${i}`}
                    href={n.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative flex gap-4 md:gap-5"
                  >
                    <div className="relative shrink-0 pt-2">
                      <div className="w-4 h-4 md:w-6 md:h-6 rounded-full border-2 border-[var(--border)] bg-[var(--background)] flex items-center justify-center group-hover:border-[var(--accent)] group-hover:shadow-[0_0_12px_rgba(225,6,0,0.5)] transition-all">
                        <div className={`w-1.5 h-1.5 md:w-2 md:h-2 rounded-full ${i === 0 ? "bg-[var(--accent)] pulse-dot" : "bg-[var(--muted)] group-hover:bg-[var(--accent)]"}`} />
                      </div>
                    </div>
                    <div className="flex-1 panel p-4 md:p-5 group-hover:border-white/20 transition-colors">
                      <div className="flex items-center gap-2 mb-2 text-xs text-[var(--muted)]">
                        <Badge color={n.source === "Autosport" ? "#FFD700" : "#64C4FF"}>{n.source}</Badge>
                        {rel && <span className="f1-number">{rel}</span>}
                      </div>
                      <h3 className="font-bold text-sm md:text-base text-white group-hover:text-gradient-red transition-colors">
                        {n.title}
                      </h3>
                      {n.description && (
                        <p className="text-xs md:text-sm text-[var(--muted)] mt-2 line-clamp-2">
                          {n.description}
                        </p>
                      )}
                      <div className="mt-3 text-[11px] text-[var(--muted)] group-hover:text-white inline-flex items-center gap-1 transition-colors">
                        Read at {n.source}
                        <ExternalLink className="w-3 h-3" />
                      </div>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
