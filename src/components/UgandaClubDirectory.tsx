"use client";

/* eslint-disable @next/next/no-img-element, react-hooks/set-state-in-effect */
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Building2, MapPin, Search, ShieldCheck } from "lucide-react";

type Club = {
  id: string;
  name: string;
  district: string;
  region: string;
  logoUrl: string;
  competitions: { id: string; name: string; level: string; region: string }[];
  sourceUrl: string;
};

type Directory = {
  clubs: Club[];
  total: number;
  regions: string[];
  updatedAt: string;
  source?: { name: string; url: string };
};

export default function UgandaClubDirectory() {
  const [directory, setDirectory] = useState<Directory>({ clubs: [], total: 0, regions: [], updatedAt: "" });
  const [region, setRegion] = useState("All");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => setQuery(new URLSearchParams(window.location.search).get("q") || ""), []);

  useEffect(() => {
    fetch("/api/uganda-clubs")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Club directory unavailable");
        setDirectory(data);
      })
      .catch((cause: Error) => setError(cause.message))
      .finally(() => setLoading(false));
  }, []);

  const clubs = useMemo(() => directory.clubs.filter((club) => {
    const matchesRegion = region === "All" || club.region === region;
    const needle = query.toLowerCase().trim();
    const matchesQuery = !needle || `${club.name} ${club.district} ${club.competitions.map((item) => item.name).join(" ")}`.toLowerCase().includes(needle);
    return matchesRegion && matchesQuery;
  }), [directory.clubs, query, region]);

  return <section className="uganda-club-directory">
    <header>
      <div><span>VERIFIED UGANDA CLUB INDEX</span><h2>Football lives in every region</h2><p>Explore clubs published in Uganda&apos;s national and regional competition records. Every profile links back to its current attributed source.</p></div>
      <aside><b>{directory.total || "50+"}</b><small>clubs indexed</small></aside>
    </header>
    <div className="club-directory-tools">
      <label><Search /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search club, district or competition" /></label>
      <div>{["All", ...directory.regions].map((item) => <button className={region === item ? "active" : ""} onClick={() => setRegion(item)} key={item}>{item}</button>)}</div>
    </div>
    {loading ? <div className="club-directory-state"><span className="pulse" />Reading current Uganda competition registers…</div> : error ? <div className="club-directory-state"><ShieldCheck />{error}. No club data has been invented.</div> : <>
      <div className="club-result-bar"><span><b>{clubs.length}</b> clubs shown</span><span><ShieldCheck /> Official records with newsroom attribution</span></div>
      <div className="uganda-club-grid">
        {clubs.map((club, index) => <Link href={`/teams/${club.id}`} className="uganda-club-card" key={club.id}>
          <div className="club-emblem">
            {club.logoUrl ? <img src={club.logoUrl} alt={`${club.name} crest`} loading={index < 12 ? "eager" : "lazy"} onError={(event) => { event.currentTarget.style.display = "none"; event.currentTarget.nextElementSibling?.removeAttribute("hidden"); }} /> : null}
            <b hidden={Boolean(club.logoUrl)}>{club.name.split(/\s+/).slice(0, 2).map((word) => word[0]).join("")}</b>
          </div>
          <div><span>{club.competitions[0]?.level || "Uganda club"}</span><h3>{club.name}</h3><p><MapPin />{club.district} · {club.region}</p><small>{club.competitions.slice(0, 2).map((item) => item.name).join(" · ")}</small></div>
          <ArrowRight />
        </Link>)}
      </div>
      {!clubs.length && <div className="club-directory-state"><Building2 />No club matches that search. Try a district or region.</div>}
    </>}
    <footer><p>Club names, registration and competition membership are synced from published Uganda Football records and checked against official FUFA and club desks.</p>{directory.source && <Link href="/sources">Review source policy <ArrowRight /></Link>}</footer>
  </section>;
}
