"use client";

/* eslint-disable react-hooks/set-state-in-effect */
import { useCallback, useEffect, useState } from "react";
import { Activity, CalendarDays, ExternalLink, Radio, RefreshCw, ShieldCheck, Trophy } from "lucide-react";

type Match = { id:string;home:string;away:string;score:string|null;date:string;clock?:string;venue?:string;status:string;league:string;sourceUrl:string };
type Row = { position:string;team:string;played:string;difference:string;points:string };
type Health = { source:string;status:string;items:number };

export default function DashboardLiveCentre() {
  const [results, setResults] = useState<Match[]>([]);
  const [fixtures, setFixtures] = useState<Match[]>([]);
  const [table, setTable] = useState<Row[]>([]);
  const [health, setHealth] = useState<Health[]>([]);
  const [checkedAt, setCheckedAt] = useState("");
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const [resultData, fixtureData, tableData, newsData] = await Promise.all([
      fetch("/api/local-football?league=uganda-premier-league&view=results", { cache:"no-store" }).then((response) => response.json()),
      fetch("/api/local-football?league=uganda-premier-league&view=fixtures", { cache:"no-store" }).then((response) => response.json()),
      fetch("/api/local-football?league=big-league&view=standings", { cache:"no-store" }).then((response) => response.json()),
      fetch("/api/local-news", { cache:"no-store" }).then((response) => response.json()),
    ]).catch(() => [{matches:[]},{matches:[]},{rows:[]},{health:[]}]);
    setResults(resultData.matches || []);
    setFixtures(fixtureData.matches || []);
    setTable(tableData.rows || []);
    setHealth(newsData.health || []);
    setCheckedAt(new Date().toISOString());
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); const timer=window.setInterval(refresh,60_000); return()=>window.clearInterval(timer); }, [refresh]);

  return <div className="dashboard-live">
    <section className="live-command"><div><span>UGANDA MATCH OPERATIONS</span><h2>Live data command centre</h2><p>Monitor current Uganda fixtures, published results, tables and source availability without leaving the dashboard.</p></div><button onClick={refresh} disabled={loading}><RefreshCw className={loading ? "spin" : ""} />Refresh sources</button></section>
    <div className="dash-cards compact"><article><Radio /><span>Live now</span><b>{fixtures.filter((item) => item.status === "LIVE").length}</b><small>Verified active fixtures</small></article><article><CalendarDays /><span>Upcoming</span><b>{fixtures.filter((item) => item.status === "UPCOMING" || item.status === "SCHEDULED").length}</b><small>Published Uganda fixtures</small></article><article><Trophy /><span>Results</span><b>{results.length}</b><small>Latest published records</small></article><article><ShieldCheck /><span>Sources online</span><b>{health.filter((item) => item.status === "available").length}</b><small>{checkedAt ? `Checked ${new Date(checkedAt).toLocaleTimeString("en-UG")}` : "Checking now"}</small></article></div>
    <div className="live-admin-grid">
      <section><header><div><span>NEXT FIXTURES</span><h3>Uganda Premier League</h3></div><Activity /></header><div>{fixtures.slice(0,8).map((match) => <a href={match.sourceUrl} target="_blank" rel="noreferrer" key={match.id}><span><b>{match.home}</b><i>{match.score || "v"}</i><b>{match.away}</b></span><small>{match.date} {match.clock || ""} · {match.venue || "Venue in source"}</small><ExternalLink /></a>)}{!fixtures.length && <p>No current fixture record is available.</p>}</div></section>
      <section><header><div><span>RECENT RESULTS</span><h3>Published scores</h3></div><Trophy /></header><div>{results.slice(0,8).map((match) => <a href={match.sourceUrl} target="_blank" rel="noreferrer" key={match.id}><span><b>{match.home}</b><i>{match.score}</i><b>{match.away}</b></span><small>{match.date} · {match.league}</small><ExternalLink /></a>)}{!results.length && <p>No current results are available.</p>}</div></section>
    </div>
    <section className="admin-table-preview"><header><span>BIG LEAGUE TABLE</span><a href="?view=content">Open publishing studio</a></header>{table.slice(0,10).map((row) => <div key={row.team}><b>{row.position}</b><span>{row.team}</span><small>P {row.played}</small><small>GD {row.difference}</small><strong>{row.points} pts</strong></div>)}</section>
  </div>;
}
