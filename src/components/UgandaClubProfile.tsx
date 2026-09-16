"use client";

/* eslint-disable @next/next/no-img-element */
import {editorialImage} from "@/lib/editorialMedia";
import { useEffect, useState } from "react";
import { ArrowUpRight, CalendarDays, MapPin, ShieldCheck, Shirt, Trophy, Users } from "lucide-react";

type Profile = {
  club: {
    id: string;
    name: string;
    district: string;
    region: string;
    logoUrl: string;
    sourceUrl: string;
    competitions: { id: string; name: string; level: string }[];
  };
  players: { id: string; name: string; shirtNumber: string; position: string; appearances: string; sourceUrl: string }[];
  links: Record<string, string>;
  attribution: string;
  updatedAt: string;
};

type Editorial = { title:string; summary:string; eyebrow?:string; content?:string[]; facts?:string[]; imageUrl?:string };

export default function UgandaClubProfile({ clubId, editorial }: { clubId: string; editorial?:Editorial | null }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch(`/api/uganda-clubs?club=${encodeURIComponent(clubId)}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Club profile unavailable");
        setProfile(data);
      })
      .catch((cause: Error) => setError(cause.message));
  }, [clubId]);

  if (error) return <section className="club-profile-state"><ShieldCheck /><h1>Club record unavailable</h1><p>{error}. West Nile Sports will not substitute an unverified team profile.</p></section>;
  if (!profile) return <section className="club-profile-state"><span className="pulse" /><h1>Opening verified club record</h1><p>Checking current competition and squad information…</p></section>;

  const { club } = profile;
  const initials = club.name.split(/\s+/).slice(0, 2).map((word) => word[0]).join("");
  return <>
    <header className="club-profile-hero">
      <div className="club-profile-emblem">{club.logoUrl ? <img src={club.logoUrl} alt={`${club.name} crest`} onError={(event) => { event.currentTarget.style.display = "none"; event.currentTarget.nextElementSibling?.removeAttribute("hidden"); }} /> : null}<b hidden={Boolean(club.logoUrl)}>{initials}</b></div>
      <div><span>UGANDA CLUB DIRECTORY · {club.region}</span><h1>{club.name}</h1><p><MapPin />{club.district}, Uganda</p></div>
      <a href={`/local?q=${encodeURIComponent(club.name.replace(/ FC$/,""))}`}>Club reporting <ArrowUpRight /></a>
    </header>
    <section className="club-profile-body">
      <div className="club-stat-ribbon"><span><Trophy /><b>{club.competitions.length}</b><small>listed competitions</small></span><span><Users /><b>{profile.players.length}</b><small>registered squad records</small></span><span><ShieldCheck /><b>Official</b><small>attributed source</small></span></div>
      {editorial && <article className="club-editorial">{editorialImage(editorial.imageUrl) && <img src={editorialImage(editorial.imageUrl)} alt="" />}<div><span>{editorial.eyebrow || "WEST NILE SPORTS CLUB DESK"}</span><h2>{editorial.title}</h2><p>{editorial.summary}</p>{editorial.content?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div></article>}
      <div className="club-profile-columns">
        <article><header><span>COMPETITION STATUS</span><h2>Current pathways</h2></header><div className="club-competition-list">{club.competitions.map((competition) => <a href={`/latest?q=${encodeURIComponent(competition.name)}`} key={competition.id}><Trophy /><span><b>{competition.name}</b><small>{competition.level}</small></span><ArrowUpRight /></a>)}</div></article>
        <aside><header><span>OFFICIAL RECORDS</span><h2>Club desk</h2></header>{[["fixtures",`/scores?view=fixtures&team=${encodeURIComponent(club.name)}`],["players","#club-squad"],["reporting",`/local?q=${encodeURIComponent(club.name.replace(/ FC$/,""))}`]].map(([label,href])=><a href={href} key={label}>{label==="fixtures"?<CalendarDays/>:label==="players"?<Users/>:<Shirt/>}<span>{label}<small>Explore on West Nile Sports</small></span><ArrowUpRight/></a>)}</aside>
      </div>
      <article className="club-squad" id="club-squad"><header><div><span>REGISTERED PLAYERS</span><h2>Published squad index</h2></div><p>{profile.attribution}</p></header>{profile.players.length ? <div>{profile.players.map((player,index)=><details className="player-record" key={player.id}><summary><i>{player.shirtNumber||String(index+1).padStart(2,"0")}</i><span><b>{player.name}</b><small>{player.position||"Squad member"}</small></span><ArrowUpRight/></summary><p>Club: {club.name}. Position: {player.position||"Not published"}. Shirt number: {player.shirtNumber||"Not published"}. Appearances: {player.appearances||"Not published"}.</p></details>)}</div> : <p className="club-squad-empty">No current squad list is published for this club. Authorised newsroom users can add verified reporting without inventing player names.</p>}</article>
    </section>
  </>;
}
