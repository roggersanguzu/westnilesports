/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { readSession } from "@/lib/auth";
import { ArrowLeft, Bookmark, Flame, Settings, Trophy } from "lucide-react";
export default async function Account() {
  const user = await readSession();
  return (
    <main className="member-page">
      <Link className="member-back" href="/"><ArrowLeft /> Back to site</Link>
      <header>
        <Link href="/">
          <img src="/images/west-nile-sports-logo.png" alt="West Nile Sports" />
        </Link>
        <div>
          <span>MEMBER DASHBOARD</span>
          <h1>Hello, {user?.name}</h1>
          <p>Your personalised West Nile Sports home.</p>
        </div>
      </header>
      <section>
        <div className="member-stat">
          <Bookmark />
          <b>0</b>
          <span>Saved stories</span>
        </div>
        <div className="member-stat">
          <Flame />
          <b>0</b>
          <span>Hot takes</span>
        </div>
        <div className="member-stat">
          <Trophy />
          <b>0</b>
          <span>Predictions</span>
        </div>
        <div className="member-stat">
          <Settings />
          <b>6</b>
          <span>Preferences</span>
        </div>
      </section>
      <Link className="article-back" href="/">
        Open personalised feed
      </Link>
    </main>
  );
}
