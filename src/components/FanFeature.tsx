"use client";
import { useState } from "react";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  Flame,
  Mic2,
  ShieldCheck,
  ThumbsUp,
  Users,
} from "lucide-react";
const features = {
  "hot-takes": {
    label: "LIVE DEBATE",
    title: "Hot Take Battles",
    intro:
      "Two arguments. One supporter verdict. Vote on the strongest case or submit your own match opinion.",
    icon: Flame,
  },
  voice: {
    label: "SUPPORTER AUDIO",
    title: "Fan Voice",
    intro:
      "Record a short reaction and bring the sound of West Nile supporters into the match conversation.",
    icon: Mic2,
  },
  badges: {
    label: "SUPPORTER REWARDS",
    title: "Loyalty Badges",
    intro:
      "Build a verified record of support through match follows, predictions, community contributions and club milestones.",
    icon: Award,
  },
};
export default function FanFeature({ slug }: { slug: string }) {
  const item = features[slug as keyof typeof features] || features["hot-takes"];
  const Icon = item.icon;
  const [votes, setVotes] = useState([128, 104]);
  const [selected, setSelected] = useState<number | null>(null);
  const [recording, setRecording] = useState(false);
  return (
    <main className="feature-page">
      <header>
        <span>
          <Icon />
          {item.label}
        </span>
        <h1>{item.title}</h1>
        <p>{item.intro}</p>
        <div>
          <Users />
          Supporter activity updates live
        </div>
      </header>
      {slug === "hot-takes" && (
        <section className="battle">
          <div className="battle-head">
            <span>ONDU VS PAIDHA · LIVE</span>
            <b>Which side makes the stronger case?</b>
          </div>
          <div className="battle-grid">
            {[
              "Onduparaka's control in midfield will decide this match.",
              "Paidha's pace on the break is the biggest threat on the pitch.",
            ].map((take, i) => (
              <article className={selected === i ? "chosen" : ""} key={take}>
                <i>{i === 0 ? "JM" : "AK"}</i>
                <span>SUPPORTER TAKE 0{i + 1}</span>
                <h2>{take}</h2>
                <p>Submitted during the second half · Verified member</p>
                <button
                  disabled={selected !== null}
                  onClick={() => {
                    setSelected(i);
                    setVotes((v) => v.map((n, x) => (x === i ? n + 1 : n)));
                  }}
                >
                  <ThumbsUp />
                  {selected === i ? "Vote recorded" : `Vote · ${votes[i]}`}
                </button>
              </article>
            ))}
          </div>
        </section>
      )}
      {slug === "voice" && (
        <section className="voice-studio">
          <Mic2 />
          <h2>
            {recording ? "Recording your reaction" : "Ready when you are"}
          </h2>
          <p>
            Voice reactions are limited to 10 seconds and enter moderation
            before publication.
          </p>
          <button onClick={() => setRecording(!recording)}>
            {recording ? "Stop recording" : "Start recording"}
          </button>
        </section>
      )}
      {slug === "badges" && (
        <section className="badge-grid">
          {[
            ["Derby Regular", "Follow three regional derbies"],
            ["West Nile Super Fan", "Complete ten supporter actions"],
            ["Grassroots Champion", "Follow five school competitions"],
          ].map(([name, detail], i) => (
            <article key={name}>
              <span>
                {i === 0 ? (
                  <ShieldCheck />
                ) : i === 1 ? (
                  <Award />
                ) : (
                  <CheckCircle2 />
                )}
              </span>
              <h2>{name}</h2>
              <p>{detail}</p>
              <b>{i === 0 ? "2 of 3" : "0% complete"}</b>
            </article>
          ))}
        </section>
      )}
      <footer>
        <Link href="/fan-zone">Explore all supporter features</Link>
        <Link href="/join">Create a free account</Link>
      </footer>
    </main>
  );
}
