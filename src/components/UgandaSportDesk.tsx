"use client";

/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {newsHref} from "@/lib/newsLinks";
import { ArrowUpRight, Clock3, Radio, RefreshCw, ShieldCheck } from "lucide-react";

type Item = { id:string;source:string;sport:string;title:string;excerpt:string;url:string;publishedAt:string };
type Health = { source:string;sport:string;status:string;items:number };

const deskSources: Record<string, { name:string; label:string; url:string }[]> = {
  football: [
    { name:"FUFA", label:"Official football authority", url:"https://fufa.co.ug/" },
    { name:"Uganda Football", label:"Competition records", url:"https://www.ugandafootball.com/directory.php?c=FUFA&f=League" },
    { name:"KCCA FC", label:"Official club fixtures", url:"https://www.kccafc.co.ug/fixtures/results" },
    { name:"Flashscore Uganda", label:"Independent live cross-check", url:"https://www.flashscore.com/football/uganda/premier-league/" },
  ],
  volleyball: [{ name:"Uganda Volleyball Federation", label:"Official fixtures and results", url:"https://ugvolley.com/calendar/fixtures-results/" }],
  basketball: [{ name:"FUBA", label:"Uganda basketball authority", url:"https://fuba.basketball/" }],
  athletics: [{ name:"Uganda Athletics", label:"Official national results", url:"https://ugandaathletics.org/results/" }],
  rugby: [{ name:"Uganda Rugby Union", label:"Fixtures, results and teams", url:"https://ugandarugbyunion.com/" }],
  netball: [{ name:"Netball Uganda", label:"League and national-team desk", url:"https://netballuganda.co.ug/" }],
  hockey: [{ name:"Uganda Hockey Association", label:"Recognised national association", url:"https://nocuganda.org/federations/" }],
  tennis: [
    { name:"Uganda Tennis Association", label:"National calendar and development", url:"https://www.tennisuganda.org/" },
    { name:"ITF Uganda", label:"Uganda tournament draws and results", url:"https://www.itftennis.com/en/tournament-calendar/?categories=All&startdate=2026&enddate=2026&searchString=Uganda" },
  ],
  boxing: [{ name:"Uganda Olympic Committee", label:"Recognised federation updates", url:"https://nocuganda.org/federations/" }],
  motorsport: [{ name:"FMU Uganda", label:"National motorsport authority", url:"https://motorsportuganda.com/" }],
};

const directSport = (slug:string, item:Item) => {
  const haystack = `${item.sport} ${item.source} ${item.title} ${item.excerpt}`.toLowerCase();
  if (slug === "football") return /football|fufa|kcca/.test(haystack);
  if (slug === "basketball") return /basketball|fuba|silverbacks|gazelles/.test(haystack);
  if (slug === "hockey") return /hockey/.test(haystack);
  if (slug === "boxing") return /boxing/.test(haystack);
  if (slug === "motorsport") return /motorsport|rally/.test(haystack);
  return haystack.includes(slug);
};

export default function UgandaSportDesk({ sport }: { sport:string }) {
  const [items, setItems] = useState<Item[]>([]);
  const [health, setHealth] = useState<Health[]>([]);
  const [checkedAt, setCheckedAt] = useState("");
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    fetch(`/api/local-news?sport=${encodeURIComponent(sport.charAt(0).toUpperCase()+sport.slice(1))}`, { cache:"no-store" }).then((response) => response.json()).then((data) => {
      setItems(data.items || []);
      setHealth(data.health || []);
      setCheckedAt(data.checkedAt || "");
    }).catch(() => { setItems([]); setHealth([]); }).finally(() => setLoading(false));
  };
  useEffect(load, [sport]);
  const updates = useMemo(() => items.filter((item) => directSport(sport, item)).slice(0, 6), [items, sport]);
  const sources = deskSources[sport] || [];
  const online = health.filter((item) => item.status === "available" && directSport(sport, { ...item, id:"", title:"", excerpt:"", url:"", publishedAt:"" })).length;

  return <section className="uganda-sport-desk">
    <header><div><span>UGANDA {sport.toUpperCase()} DESK</span><h2>Published updates and official records</h2><p>Current headlines are refreshed from attributed Uganda sources. Results are linked to their publisher and missing local information is reserved for newsroom verification.</p></div><button onClick={load} disabled={loading}><RefreshCw className={loading ? "spin" : ""} />Refresh desk</button></header>
    <div className="sport-desk-telemetry"><span><Radio /><b>{online}</b> relevant sources online</span><span><Clock3 />{checkedAt ? `Checked ${new Date(checkedAt).toLocaleTimeString("en-UG", { hour:"2-digit", minute:"2-digit" })}` : "Checking sources"}</span><span><ShieldCheck />Attribution required</span></div>
    <div className="sport-desk-grid">
      <div className="sport-desk-updates">{updates.map((item) => <Link href={newsHref(item)} key={item.id}><span>{item.source}</span><h3>{item.title}</h3><p>{item.excerpt}</p><small>{item.publishedAt && !Number.isNaN(Date.parse(item.publishedAt)) ? new Date(item.publishedAt).toLocaleDateString("en-UG", { day:"numeric", month:"short", year:"numeric" }) : "Published source"}<ArrowUpRight /></small></Link>)}{!loading && !updates.length && <div className="sport-desk-empty"><ShieldCheck /><b>No current syndicated headline</b><p>Use the official records alongside this panel. A West Nile Sports editor can add verified local reporting from the dashboard.</p></div>}</div>
      <aside><span>VERIFICATION NETWORK</span><h3>Published source desks</h3>{sources.map((source) => <Link href={source.url} target="_blank" rel="noopener noreferrer" key={source.url}><span><b>{source.name}</b><small>{source.label}</small></span><ArrowUpRight /></Link>)}</aside>
    </div>
  </section>;
}
