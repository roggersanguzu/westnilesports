import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";

const names: Record<string, string> = {
  latest: "Latest reporting",
  local: "West Nile sport",
  international: "International sport",
  scores: "Live match centre",
  tables: "Tables and standings",
  trending: "Most read",
  sports: "All sports",
  grassroots: "Schools and grassroots",
  venues: "Venue guides",
  join: "Join the community",
  contact: "Contact the newsroom",
  contributors: "Contributor network",
  about: "About West Nile Sports",
  advertise: "Advertising",
  privacy: "Privacy policy",
  terms: "Terms of use",
  cookies: "Cookie policy",
  "editorial-policy": "Editorial policy",
  "fan-zone": "Fan zone",
};

export default async function SectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const title = names[section] ?? section.replaceAll("-", " ");
  return (
    <main className="inside-page">
      <nav>
        <Link href="/">
          <ArrowLeft /> Back to West Nile Sports
        </Link>
      </nav>
      <header>
        <span>WEST NILE SPORTS</span>
        <h1>{title}</h1>
        <p>
          This section is ready for live editorial, competition and community
          data. Browse the homepage for the full publication experience.
        </p>
      </header>
      <section>
        <h2>Latest updates</h2>
        {[
          "Regional coverage from our sports desk",
          "Fixtures, results and official notices",
          "Analysis and voices from the community",
        ].map((item, i) => (
          <Link href={`/stories/${section}-update-${i + 1}`} key={item}>
            <b>0{i + 1}</b>
            <span>
              {item}
              <small>West Nile Sports Desk · Updated today</small>
            </span>
            <ArrowRight />
          </Link>
        ))}
      </section>
    </main>
  );
}
