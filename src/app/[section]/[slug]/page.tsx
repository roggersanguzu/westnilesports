/* eslint-disable @next/next/no-img-element, react/no-unescaped-entities */
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock3,
  MapPin,
  Share2,
  Trophy,
} from "lucide-react";
import type { Metadata } from "next";
import { connectMongo } from "@/lib/mongodb";
import { Article } from "@/models/Article";
import FanFeature from "@/components/FanFeature";
const titleFrom = (slug: string) =>
  slug.replaceAll("-", " ").replace(/\b\w/g, (c) => c.toUpperCase());
const storyData: Record<
  string,
  {
    category: string;
    title: string;
    summary: string;
    image: string;
    paragraphs: string[];
    quote: string;
  }
> = {
  "onduparaka-season-drive": {
    category: "Local football",
    title: "Onduparaka begin a new chapter with the region firmly behind them",
    summary:
      "The Caterpillars are building for the new campaign with renewed purpose, community backing and a clear route forward.",
    image: "/images/football-report.jpg",
    paragraphs: [
      "Preparations for the new campaign have placed recruitment, player welfare and stronger community links at the centre of Onduparaka's plans.",
      "Club officials want the new season to represent more than results. Their programme is designed to reconnect the senior team with schools, academies and supporters across Arua and the wider West Nile region.",
      "The final squad and fixture information will be confirmed through official club and competition announcements. West Nile Sports will update this report when verified details are released.",
    ],
    quote:
      "The strength of West Nile football has always come from the people who support it.",
  },
  "arua-volleyball-finals": {
    category: "Volleyball",
    title: "Arua City volleyball finals deliver a night to remember",
    summary:
      "Long rallies, full stands and a five set contest show why volleyball is growing quickly across West Nile.",
    image: "/images/volleyball-report.jpg",
    paragraphs: [
      "The city finals brought together established players and a new generation of school talent in a competitive programme that continued into the evening.",
      "Coaches praised the improved technical standard, particularly in service reception and defence. Organisers also highlighted the growing number of women's teams taking part.",
      "Confirmed results, player awards and the next competition dates will be added after verification by tournament officials.",
    ],
    quote:
      "Volleyball now has the audience and talent required to become one of the region's leading sports.",
  },
  "schools-athletics-future": {
    category: "Athletics",
    title: "School athletics is creating the region's next wave of champions",
    summary:
      "Coaches from Nebbi, Moyo and Yumbe explain how regular competition is uncovering exceptional young talent.",
    image: "/images/west-nile-hero.png",
    paragraphs: [
      "School competitions remain one of the most important routes into organised athletics in West Nile.",
      "Teachers and volunteer coaches are calling for consistent calendars, safer training spaces and better links between district events and national championships.",
      "Our grassroots desk will maintain a verified calendar for trials, district meetings and championship events.",
    ],
    quote:
      "Talent is widely distributed. Opportunity and consistent competition must follow it.",
  },
  "basketball-arua-falcons": {
    category: "Basketball",
    title: "Arua Falcons put youth development at the centre of their plan",
    summary:
      "The programme pairs league competition with coaching clinics for emerging players.",
    image: "/images/basketball-report.jpg",
    paragraphs: [
      "The club's development plan combines regular training, mentorship and competitive minutes for younger players.",
      "Basketball continues to gain ground in schools and community courts across Arua. Better coordination between clubs and schools could create a dependable pathway into national competition.",
      "Schedules and registration information will be published when confirmed by organisers.",
    ],
    quote:
      "Development works when young players can see a pathway from their first session to senior competition.",
  },
};
const sportData: Record<
  string,
  {
    description: string;
    image: string;
    competitions: string[];
    stories: string[];
  }
> = {
  football: {
    description:
      "Complete coverage of West Nile clubs, the FUFA competitions, Uganda Cranes and the international game.",
    image: "/images/football-report.jpg",
    competitions: [
      "FUFA Big League",
      "West Nile Regional League",
      "Uganda Cup",
      "Premier League",
    ],
    stories: [
      "Onduparaka build for the new campaign",
      "Regional transfer centre",
      "School football calendar",
    ],
  },
  volleyball: {
    description:
      "Regional clubs, schools, national championships and international volleyball.",
    image: "/images/volleyball-report.jpg",
    competitions: [
      "West Nile Open",
      "Schools Ball Games",
      "National Volleyball League",
      "Beach Volleyball",
    ],
    stories: [
      "Arua City finals deliver a classic",
      "New school teams join regional calendar",
      "Coaches focus on youth development",
    ],
  },
  basketball: {
    description:
      "Local clubs, schools basketball, Uganda's national competitions and the NBA.",
    image: "/images/basketball-report.jpg",
    competitions: [
      "Regional Series",
      "Schools Basketball",
      "National Basketball League",
      "NBA",
    ],
    stories: [
      "Arua Falcons invest in youth",
      "Regional series fixtures confirmed",
      "Community courts grow the game",
    ],
  },
  athletics: {
    description:
      "Track, field, road running and the athletes representing West Nile.",
    image: "/images/west-nile-hero.png",
    competitions: [
      "District Trials",
      "National Championships",
      "Road Running",
      "World Athletics",
    ],
    stories: [
      "Schools uncover new champions",
      "District trials guide",
      "Athlete development explained",
    ],
  },
};
const matchData: Record<
  string,
  {
    league: string;
    home: string;
    away: string;
    score: string;
    status: string;
    venue: string;
    summary: string;
  }
> = {
  "ondu-paidha": {
    league: "FUFA Big League",
    home: "Onduparaka FC",
    away: "Paidha Black Angels",
    score: "2 : 1",
    status: "67 minutes",
    venue: "Greenlight Stadium, Arua",
    summary:
      "Live regional football coverage with verified updates from the official club desk.",
  },
  "arua-koboko": {
    league: "West Nile Open Volleyball",
    home: "Arua City VC",
    away: "Koboko VC",
    score: "2 : 1",
    status: "Set four",
    venue: "Arua City",
    summary:
      "Set scores, match events and venue reporting from the West Nile Open.",
  },
};
async function findArticle(slug: string) {
  try {
    await connectMongo();
    return await Article.findOne({ slug, status: "PUBLISHED" })
      .populate("author", "name")
      .lean();
  } catch {
    return null;
  }
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string; slug: string }>;
}): Promise<Metadata> {
  const { section, slug } = await params;
  const article = section === "stories" ? await findArticle(slug) : null;
  const local = storyData[slug];
  const title = article?.title || local?.title || titleFrom(slug);
  return {
    title: `${title} | West Nile Sports`,
    description:
      article?.summary ||
      local?.summary ||
      `Verified ${title} coverage from West Nile Sports.`,
    alternates: { canonical: `/${section}/${slug}` },
    openGraph: {
      title,
      type: "article",
      images: [
        article?.media?.[0]?.url ||
          local?.image ||
          "/images/west-nile-hero.png",
      ],
    },
  };
}
export default async function DetailPage({
  params,
}: {
  params: Promise<{ section: string; slug: string }>;
}) {
  const { section, slug } = await params;
  if (section === "fan-zone") return <FanFeature slug={slug} />;
  if (section === "sports") return <SportPage slug={slug} />;
  if (section === "matches") return <MatchPage slug={slug} />;
  const article = section === "stories" ? await findArticle(slug) : null;
  const local = storyData[slug];
  const title = article?.title || local?.title || titleFrom(slug);
  const author = article?.author as unknown as { name?: string } | undefined;
  const image = article?.media?.[0]?.url || local?.image;
  const paragraphs = article?.content?.split(/\n\n+/) ||
    local?.paragraphs || [
      "This report is being prepared by the West Nile Sports newsroom. Verified details and original reporting will be added as they are confirmed.",
    ];
  return (
    <main className="article-page">
      <DetailNav section={section} />
      <article>
        <span>
          {article?.category || local?.category || titleFrom(section)}
        </span>
        <h1>{title}</h1>
        <div className="article-meta">
          <b>{author?.name || "West Nile Sports Desk"}</b>
          <small>
            <Clock3 />
            Updated today · 5 min read
          </small>
          <button>
            <Share2 />
            Share
          </button>
        </div>
        {image ? (
          <img className="article-cover-image" src={image} alt={title} />
        ) : (
          <div className="article-cover" />
        )}
        <p className="standfirst">
          {article?.summary ||
            local?.summary ||
            "Verified reporting and analysis from the West Nile Sports newsroom."}
        </p>
        {paragraphs.map((paragraph: string) => (
          <p key={paragraph.slice(0, 60)}>{paragraph}</p>
        ))}
        <blockquote>
          {local?.quote ||
            "Every report is checked against clubs, organisers and trusted sources before publication."}
        </blockquote>
        {article?.sourceLinks?.length ? (
          <aside className="article-sources">
            <b>Sources and references</b>
            {article.sourceLinks.map(
              (source: { name?: string; url?: string }) => (
                <a
                  key={source.url}
                  href={source.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {source.name || source.url}
                </a>
              ),
            )}
          </aside>
        ) : null}
        <Related category={local?.category || "Latest"} />
      </article>
    </main>
  );
}
function DetailNav({ section }: { section: string }) {
  return (
    <nav>
      <Link href="/">
        <ArrowLeft />
        West Nile Sports
      </Link>
      <Link href={`/${section}`}>{titleFrom(section)}</Link>
    </nav>
  );
}
function Related({ category }: { category: string }) {
  return (
    <section className="related-content">
      <header>
        <span>CONTINUE READING</span>
        <h2>More {category}</h2>
      </header>
      <div>
        {[
          "Latest results and reaction",
          "The next fixtures to follow",
          "Analysis from the sports desk",
        ].map((title, i) => (
          <Link href="/latest" key={title}>
            <b>0{i + 1}</b>
            <span>
              {title}
              <small>Updated today</small>
            </span>
            <ArrowRight />
          </Link>
        ))}
      </div>
      <Link className="article-back" href="/">
        Return to the homepage
      </Link>
    </section>
  );
}
function SportPage({ slug }: { slug: string }) {
  const sport = sportData[slug] || {
    description: `Coverage, fixtures and reporting for ${titleFrom(slug)}.`,
    image: "/images/football-report.jpg",
    competitions: [
      "Regional competition",
      "Uganda championship",
      "International coverage",
    ],
    stories: ["Latest news", "Fixtures and results", "Analysis"],
  };
  return (
    <main className="context-page">
      <DetailNav section="sports" />
      <header>
        <img src={sport.image} alt="" />
        <div>
          <span>SPORTS HUB</span>
          <h1>{titleFrom(slug)}</h1>
          <p>{sport.description}</p>
        </div>
      </header>
      <section>
        <div className="context-block">
          <h2>Competitions</h2>
          <div className="context-cards">
            {sport.competitions.map((c, i) => (
              <Link
                href={`/competitions/${c.toLowerCase().replaceAll(" ", "-")}`}
                key={c}
              >
                <Trophy />
                <span>
                  <small>COMPETITION 0{i + 1}</small>
                  <b>{c}</b>
                </span>
                <ArrowRight />
              </Link>
            ))}
          </div>
        </div>
        <div className="context-block">
          <h2>Latest {titleFrom(slug)}</h2>
          <div className="context-stories">
            {sport.stories.map((s, i) => (
              <Link href="/latest" key={s}>
                <b>0{i + 1}</b>
                <span>
                  {s}
                  <small>West Nile Sports Desk</small>
                </span>
                <ArrowRight />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
function MatchPage({ slug }: { slug: string }) {
  const match = matchData[slug] || {
    league: "Match centre",
    home: "Home team",
    away: "Away team",
    score: "VS",
    status: "Scheduled",
    venue: "Venue to be confirmed",
    summary: "Verified match information and live updates.",
  };
  return (
    <main className="context-page match-detail">
      <DetailNav section="scores" />
      <header>
        <div>
          <span>{match.league}</span>
          <h1>
            {match.home}
            <i>{match.score}</i>
            {match.away}
          </h1>
          <p>{match.summary}</p>
        </div>
      </header>
      <section>
        <div className="match-facts">
          <span>
            <Clock3 />
            {match.status}
          </span>
          <span>
            <MapPin />
            {match.venue}
          </span>
          <span>
            <CalendarDays />
            Updated live
          </span>
        </div>
        <div className="context-block">
          <h2>Match timeline</h2>
          <div className="timeline">
            <p>
              <b>67'</b> Live match update
            </p>
            <p>
              <b>45'</b> Second half started
            </p>
            <p>
              <b>HT</b> Half time report confirmed
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
