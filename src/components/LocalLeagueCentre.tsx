"use client";

/* eslint-disable react-hooks/set-state-in-effect */
import { newsHref } from "@/lib/newsLinks";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  ExternalLink,
  Newspaper,
  ShieldCheck,
  Trophy,
} from "lucide-react";

type Competition = {
  id: string;
  name: string;
  tier: string;
  season: string;
  district: string;
  available: boolean;
  verificationUrl?: string;
};
type Match = {
  id: string;
  home: string;
  away: string;
  score: string | null;
  date: string;
  status: string;
  league: string;
  sourceUrl: string;
};
type Row = {
  position: string;
  team: string;
  played: string;
  won: string;
  drawn: string;
  lost: string;
  difference: string;
  points: string;
};
type NewsItem = {
  id: string;
  source: string;
  sport: string;
  title: string;
  excerpt: string;
  url: string;
  publishedAt: string;
};

const defaults: Competition[] = [
  { id: "uganda-premier-league", name: "Uganda Premier League", tier: "First division", season: "2026/27", district: "Uganda", available: true },
  { id: "big-league", name: "FUFA Big League", tier: "Second division", season: "2025/26", district: "Uganda", available: true },
  { id: "west-nile-regional", name: "West Nile Regional League", tier: "Third division", season: "2025/26", district: "West Nile", available: true },
  { id: "west-nile-fourth", name: "West Nile Fourth Division", tier: "Fourth division", season: "2025/26", district: "West Nile", available: true },
  { id: "arua-fifth", name: "Arua City Fifth Division", tier: "District fifth division", season: "2025/26", district: "Arua City", available: true },
];
const tabs = ["summary", "live", "news", "results", "fixtures", "standings", "transfers", "odds"];

export default function LocalLeagueCentre({ initialLeague = "big-league", initialTab = "summary", initialMatch, initialTeam }: { initialLeague?: string; initialTab?: string; initialMatch?: string; initialTeam?:string }) {
  const [selectedMatch,setSelectedMatch]=useState(initialMatch||"");
  const [tab, setTab] = useState(initialTab);
  const [league, setLeague] = useState(initialLeague);
  const [competitions, setCompetitions] = useState(defaults);
  const [matches, setMatches] = useState<Match[]>([]);
  const [rows, setRows] = useState<Row[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [verificationUrl, setVerificationUrl] = useState("");

  useEffect(() => {
    setLoading(true);
    setMessage("");
    if (["news", "transfers"].includes(tab)) {
      fetch("/api/local-news?sport=Football")
        .then((response) => response.json())
        .then((data) => setNews(data.items || []))
        .catch(() => setMessage("The Uganda football news desk is temporarily unavailable."))
        .finally(() => setLoading(false));
      return;
    }
    if (tab === "odds") {
      setLoading(false);
      return;
    }
    const view = tab === "standings" ? "standings" : ["fixtures", "live"].includes(tab) ? "fixtures" : "results";
    fetch(`/api/local-football?league=${encodeURIComponent(league)}&view=${view}`)
      .then((response) => response.json())
      .then((data) => {
        setCompetitions(data.competitions || defaults);
        setMatches(tab === "live" ? (data.matches || []).filter((match: Match) => match.status === "LIVE") : data.matches || []);
        setRows(data.rows || []);
        setMessage(data.message || "");
        setSourceUrl(data.source?.url || "");
        setVerificationUrl(data.source?.verificationUrl || "");
      })
      .catch(() => setMessage("The competition desk is temporarily unavailable."))
      .finally(() => setLoading(false));
  }, [league, tab]);

  const teamMatches = initialTeam ? matches.filter(item=>`${item.home} ${item.away}`.toLowerCase().includes(initialTeam.toLowerCase().replace(/ fc$/,""))) : matches;
  const active = competitions.find((item) => item.id === league) || competitions[0];
  const transferNews = news.filter((item) => /transfer|sign|join|contract|squad/i.test(item.title));

  return (
    <section className="local-league-centre">
      <header>
        <div>
          <span>WEST NILE FOOTBALL PYRAMID</span>
          <h2>Every league. Every district.</h2>
          <p>
            Follow published records from Uganda&apos;s top divisions to West Nile district football,
            with local information verified and controlled by the West Nile Sports newsroom.
          </p>
        </div>
        <ShieldCheck />
      </header>

      <div className="league-levels">
        {competitions.slice(0, 5).map((item, index) => (
          <button className={league === item.id ? "active" : ""} onClick={() => setLeague(item.id)} key={item.id}>
            <b>{String(index + 1).padStart(2, "0")}</b>
            <span>
              {item.name}
              <small>{item.tier}</small>
            </span>
          </button>
        ))}
      </div>

      <div className="centre-controls local-controls">
        <div>
          {tabs.map((item) => (
            <button className={tab === item ? "active" : ""} onClick={() => setTab(item)} key={item}>
              {item}
            </button>
          ))}
        </div>
        <select value={league} onChange={(event) => setLeague(event.target.value)} aria-label="Select a Uganda or West Nile league">
          {competitions.map((item) => (
            <option value={item.id} key={item.id}>
              {item.name}{item.available ? "" : " · newsroom"}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="centre-loading"><Clock3 />Checking local competition records…</div>
      ) : tab === "summary" ? (
        <div className="league-summary">
          <article>
            <span>{active.tier} · {active.season}</span>
            <h3>{active.name}</h3>
            <p>{message || `Results, fixtures and standings for ${active.name}, checked against published competition records.`}</p>
            <div>
              <button onClick={() => setTab("results")}>Latest results <ArrowRight /></button>
              <button onClick={() => setTab("standings")}>Table <Trophy /></button>
            </div>
          </article>
          <aside>
            <b>Verification desk</b>
            <p>Scores are attributed to their publisher. Missing district information is never guessed and can be added by authorised newsroom staff.</p>
            {sourceUrl && <a href={sourceUrl} target="_blank" rel="noreferrer">Published record <ExternalLink /></a>}
            {verificationUrl && <a href={verificationUrl} target="_blank" rel="noreferrer">Cross-check source <ExternalLink /></a>}
            <a href="https://www.kccafc.co.ug/news" target="_blank" rel="noreferrer">KCCA official desk <ExternalLink /></a>
          </aside>
        </div>
      ) : tab === "standings" ? (
        <div className="world-table local-table">
          <header><b>POS</b><b>CLUB</b><b>P</b><b>GD</b><b>PTS</b></header>
          {rows.map((row) => <div key={`${row.position}-${row.team}`}><b>{row.position}</b><span>{row.team}</span><span>{row.played}</span><span>{row.difference}</span><strong>{row.points}</strong></div>)}
          {!rows.length && <Empty message={message} />}
        </div>
      ) : tab === "news" ? (
        <div className="world-news local-news-grid">
          {news.slice(0, 9).map((item) => (
            <a href={newsHref(item)} key={item.url}>
              <span>{item.sport} · {item.source}</span>
              <h3>{item.title}</h3>
              <p>{item.excerpt}</p>
              <b>Read source summary <ExternalLink /></b>
            </a>
          ))}
          {!news.length && <Empty message={message} />}
        </div>
      ) : tab === "transfers" ? (
        transferNews.length ? <div className="world-news local-news-grid">
          {transferNews.slice(0, 9).map((item) => (
            <a href={newsHref(item)} key={item.url}>
              <span>Transfer reports · {item.source}</span>
              <h3>{item.title}</h3>
              <p>{item.excerpt}</p>
              <b>Read source summary <ExternalLink /></b>
            </a>
          ))}
        </div> : <Empty message="No verified transfer item is currently available. Club announcements and FUFA registrations will appear here after publication." />
      ) : tab === "odds" ? (
        <div className="odds-policy">
          <ShieldCheck />
          <div><span>RESPONSIBLE DATA POLICY</span><h3>Odds require a licensed feed</h3><p>West Nile Sports does not copy betting prices or invent markets. Where available, supporters can use the linked publisher to verify Uganda Premier League match data directly.</p></div>
          <a href={verificationUrl || "https://www.flashscore.com/football/uganda/premier-league/"} target="_blank" rel="noreferrer">Open Flashscore Uganda <ExternalLink /></a>
        </div>
      ) : (
        <div className="fixture-grid local-fixtures">
          {teamMatches.map((item) => (
            <button className="fixture-record" aria-expanded={selectedMatch===item.id} onClick={()=>setSelectedMatch(selectedMatch===item.id?"":item.id)} key={item.id}>
              <span>{item.league} · {item.status}</span>
              <h3>{item.home}<b>{item.score || "v"}</b>{item.away}</h3>
              <p><CalendarDays />{item.date || "Competition record"}</p>
              <small>Uganda Football - match details</small>
              {selectedMatch===item.id&&<span className="fixture-expanded">{item.home} v {item.away}: {item.status}. {item.score?`Published score: ${item.score}.`:"No final score has been published."} Competition: {item.league}. Date: {item.date||"Awaiting confirmation"}.</span>}
            </button>
          ))}
          {!teamMatches.length && <Empty message={message} />}
        </div>
      )}
    </section>
  );
}

function Empty({ message }: { message: string }) {
  return <div className="centre-empty"><Newspaper />{message || "No verified records are published for this view yet. The newsroom can update this competition when official information arrives."}</div>;
}
