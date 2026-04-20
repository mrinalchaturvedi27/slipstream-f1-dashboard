// Pulls F1 news from public RSS feeds. No mock data.
// Uses Autosport F1 news RSS (publicly available) and Motorsport.com as fallback.

export type NewsItem = {
  title: string;
  link: string;
  pubDate: string;
  source: string;
  description?: string;
};

const FEEDS = [
  { url: "https://www.autosport.com/rss/f1/news/", source: "Autosport" },
  { url: "https://www.motorsport.com/rss/f1/news/", source: "Motorsport.com" },
];

function stripHtml(s: string) {
  return s
    .replace(/<!\[CDATA\[(.*?)\]\]>/gs, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();
}

function parseItems(xml: string, source: string): NewsItem[] {
  const items: NewsItem[] = [];
  const itemRe = /<item[^>]*>([\s\S]*?)<\/item>/g;
  let m: RegExpExecArray | null;
  while ((m = itemRe.exec(xml)) !== null) {
    const block = m[1];
    const title = block.match(/<title[^>]*>([\s\S]*?)<\/title>/)?.[1] ?? "";
    const link = block.match(/<link[^>]*>([\s\S]*?)<\/link>/)?.[1] ?? "";
    const pubDate = block.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/)?.[1] ?? "";
    const description = block.match(/<description[^>]*>([\s\S]*?)<\/description>/)?.[1] ?? "";
    if (title && link) {
      items.push({
        title: stripHtml(title),
        link: stripHtml(link),
        pubDate,
        source,
        description: stripHtml(description).slice(0, 220),
      });
    }
  }
  return items;
}

export async function getF1News(limit = 24): Promise<NewsItem[]> {
  const results = await Promise.allSettled(
    FEEDS.map(async (f) => {
      const res = await fetch(f.url, {
        next: { revalidate: 900 },
        headers: { "User-Agent": "F1-Dashboard/1.0" },
      });
      if (!res.ok) throw new Error(`feed ${res.status}`);
      const xml = await res.text();
      return parseItems(xml, f.source);
    }),
  );
  const all: NewsItem[] = [];
  for (const r of results) if (r.status === "fulfilled") all.push(...r.value);
  // sort by date desc
  all.sort((a, b) => {
    const da = new Date(a.pubDate).getTime() || 0;
    const db = new Date(b.pubDate).getTime() || 0;
    return db - da;
  });
  return all.slice(0, limit);
}
