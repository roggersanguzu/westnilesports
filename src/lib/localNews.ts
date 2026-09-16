import "server-only";
import {feedImage} from "@/lib/feedImage";
import {archiveFeed} from "@/lib/newsArchive";
import { createHash } from "crypto";

export type LocalNewsItem = {
  id: string;
  source: string;
  sport: string;
  title: string;
  excerpt: string;
  url: string;
  publishedAt: string;
  image?: string;
  category?:string;format?:string;content?:string[];views?:number;
};

const decodeEntities = (value: string) => value
  .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(Number.parseInt(code, 16)))
  .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
  .replace(/&lt;/gi, "<").replace(/&gt;/gi, ">")
  .replace(/&amp;/gi, "&").replace(/&quot;/gi, '"')
  .replace(/&#39;|&apos;/gi, "'").replace(/&nbsp;/gi, " ")
  .replace(/&hellip;/gi, "…").replace(/&mdash;/gi, "—").replace(/&ndash;/gi, "–");

export const cleanFeedText = (input: string) => {
  let value = input.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
  value = decodeEntities(decodeEntities(value));
  value = value
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<img\b[\s\S]*?>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/(?:alt|src|srcset|sizes|loading|decoding|data-[\w-]+)\s*=\s*["'][^"']*["']/gi, " ")
    .replace(/\s*["']?\s*\/?\s*>/g, " ")
    .replace(/\bThe post\b[\s\S]*?\bappeared first on\b[^.]*\.?/gi, " ")
    .replace(/Continue reading\s*\.{0,3}/gi, " ")
    .replace(/â|â€™/g, "’").replace(/â|â€˜/g, "‘")
    .replace(/â|â€œ/g, "“").replace(/â|â€/g, "”")
    .replace(/â|â€“/g, "–").replace(/â|â€”/g, "—").replace(/â¦|â€¦/g, "…")
    .replace(/\s+/g, " ")
    .trim();
  return value;
};

const tag = (item: string, name: string) => cleanFeedText(
  item.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)<\\/${name}>`, "i"))?.[1] || "",
);
const idFor = (url: string) => createHash("sha1").update(url).digest("hex").slice(0, 20);
const clip = (value:string, length=300) => value.length <= length ? value : `${value.slice(0,length).replace(/\s+\S*$/, "")}…`;

const sources = [
  { source:"FUFA", sport:"Uganda football", url:"https://www.fufa.co.ug/?s=west+nile&feed=rss", type:"rss" },
  { source:"Kawowo Sports", sport:"Club football", url:"https://kawowo.com/tag/onduparaka-fc/feed/", type:"rss" },
  { source:"FUFA", sport:"Uganda football", url:"https://www.fufa.co.ug/feed/", type:"rss" },
  { source:"Kawowo Sports", sport:"Uganda sport", url:"https://kawowo.com/feed/", type:"rss" },
  { source:"KCCA FC", sport:"Club football", url:"https://www.kccafc.co.ug/news", type:"page" },
  { source:"Uganda Rugby Union", sport:"Rugby", url:"https://ugandarugbyunion.com/feed/", type:"rss" },
  { source:"Uganda Volleyball Federation", sport:"Volleyball", url:"https://ugvolley.com/feed/", type:"rss" },
  { source:"Uganda Athletics", sport:"Athletics", url:"https://ugandaathletics.org/feed/", type:"rss" },
  { source:"Netball Uganda", sport:"Netball", url:"https://netballuganda.co.ug/feed/", type:"rss" },
  { source:"USSSA", sport:"Schools and grassroots", url:"https://usssaonline.com/feed/", type:"rss" },
  { source:"FUBA", sport:"Basketball", url:"https://fuba.basketball/", type:"page" },
  { source:"Uganda Tennis Association", sport:"Tennis", url:"https://www.tennisuganda.org/feed/", type:"rss" },
  { source:"Uganda Olympic Committee", sport:"Uganda multi-sport", url:"https://nocuganda.org/feed/", type:"rss" },
] as const;

export async function fetchLocalNews(sport?: string) {
  const selectedSources = sport ? [...sources.filter(s => s.sport.toLowerCase() === sport.toLowerCase() || (sport === "Football" && /football/i.test(s.sport))), { source: "Kawowo Sports", sport, url: `https://kawowo.com/category/${sport.toLowerCase()}/feed/`, type: "rss" }] : sources;
  const checkedAt = new Date().toISOString();
  const settled = await Promise.allSettled(selectedSources.map(async (source) => {
    const started = Date.now();
    const response = await fetch(source.url, {
      next: { revalidate:900 }, signal:AbortSignal.timeout(9000),
      headers:{ "user-agent":"WestNileSports/1.0 attributed news reader" },
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const body = await response.text();
    const items: LocalNewsItem[] = source.type === "rss"
      ? [...body.matchAll(/<item[^>]*>([\s\S]*?)<\/item>/gi)].slice(0,10).map((match) => {
          const url = tag(match[1], "link");
          return { id:idFor(url), source:source.source, sport:source.sport, title:tag(match[1], "title"), excerpt:clip(tag(match[1], "description")), url, publishedAt:tag(match[1], "pubDate"), image:feedImage(match[1],url) };
        }).filter((item) => item.title && /^https?:\/\//i.test(item.url))
      : [...body.matchAll(/<a[^>]+href=["']([^"']*\/news\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)].map((match) => {
          const url = new URL(match[1], source.url).toString();
          return { id:idFor(url), source:source.source, sport:source.sport, title:cleanFeedText(match[2]).slice(0,160), excerpt:`Official ${source.sport.toLowerCase()} update from ${source.source}.`, url, publishedAt:"" };
        }).filter((item,index,array) => item.title.length > 12 && array.findIndex((other) => other.url === item.url) === index).slice(0,10);
    return { source, items, responseMs:Date.now() - started };
  }));
  const health = settled.map((result,index) => result.status === "fulfilled"
    ? { source:result.value.source.source, sport:result.value.source.sport, status:"available", items:result.value.items.length, responseMs:result.value.responseMs }
    : { source:selectedSources[index].source, sport:selectedSources[index].sport, status:"unavailable", items:0 });
  const items: LocalNewsItem[] = [];
  settled.forEach((result) => { if (result.status === "fulfilled") items.push(...result.value.items); });
  items.sort((a,b) => (Date.parse(b.publishedAt) || 0) - (Date.parse(a.publishedAt) || 0));
  return { items:items.filter((item,index,array)=>array.findIndex(other=>other.url===item.url)===index).slice(0,120), health, checkedAt, mode:"uganda-local-priority" };
}

export async function getLocalNews(sport?:string,force=false){return archiveFeed(sport,()=>fetchLocalNews(sport),force);}
