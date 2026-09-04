import { NextResponse } from "next/server";

const feeds = [
  { source: "ESPN", sport: "Football", url: "https://www.espn.com/espn/rss/soccer/news" },
  { source: "ESPN", sport: "Basketball", url: "https://www.espn.com/espn/rss/nba/news" },
  { source: "BBC Sport", sport: "Football", url: "https://feeds.bbci.co.uk/sport/football/rss.xml" },
  { source: "BBC Sport", sport: "Athletics", url: "https://feeds.bbci.co.uk/sport/athletics/rss.xml" },
  { source: "The Guardian", sport: "Football", url: "https://www.theguardian.com/football/rss" },
] as const;

const clean = (value: string) => value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
const tag = (item: string, name: string) => clean(item.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)<\\/${name}>`, "i"))?.[1] || "");

export async function GET() {
  const checkedAt = new Date().toISOString();
  const settled = await Promise.allSettled(feeds.map(async (feed) => {
    const started = Date.now();
    const response = await fetch(feed.url, { next: { revalidate: 900 }, signal: AbortSignal.timeout(8000), headers: { "user-agent": "WestNileSports/1.0 RSS reader" } });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const xml = await response.text();
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)].slice(0, 6).map((match) => ({ source: feed.source, sport: feed.sport, title: tag(match[1], "title"), excerpt: tag(match[1], "description"), url: tag(match[1], "link"), publishedAt: tag(match[1], "pubDate") })).filter((item) => item.title && item.url);
    return { feed, items, responseMs: Date.now() - started };
  }));
  const health = settled.map((result, index) => result.status === "fulfilled" ? { source: result.value.feed.source, sport: result.value.feed.sport, status: "available", items: result.value.items.length, responseMs: result.value.responseMs } : { source: feeds[index].source, sport: feeds[index].sport, status: "unavailable", items: 0 });
  const items = settled.flatMap((result) => result.status === "fulfilled" ? result.value.items : []).sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)).slice(0, 18);
  return NextResponse.json({ items, health, checkedAt, mode: "multi-source-fallback" }, { headers: { "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600" } });
}
