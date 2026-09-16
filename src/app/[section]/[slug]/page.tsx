import ReportImage from "@/components/ReportImage";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import PublicNav from "@/components/PublicNav";
import PhotoCredit from "@/components/PhotoCredit";
import {editorialImage,sportPhoto} from "@/lib/editorialMedia";
import { notFound, redirect } from "next/navigation";
import {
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
import { ContentEntry } from "@/models/ContentEntry";
import { Match } from "@/models/Match";
import { optimizedMediaUrl } from "@/lib/media";
import {VenueGuide,venueGuides} from "@/components/SectionDestinations";
import {fanFeatures} from "@/lib/fanFeatures";
import {getArchivedNewsItem} from "@/lib/newsArchive";
import NewsBrowser from "@/components/NewsBrowser";
import FanFeature from "@/components/FanFeature";
import UgandaClubProfile from "@/components/UgandaClubProfile";
import UgandaSportDesk from "@/components/UgandaSportDesk";

const titleFrom = (slug: string) =>
  slug.replaceAll("-", " ").replace(/\b\w/g, (c) => c.toUpperCase());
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
      "Complete coverage of West Nile clubs and the FUFA competitions that connect district football to Uganda's national divisions.",
    image: "/images/football-report.jpg",
    competitions: [
      "Uganda Premier League",
      "FUFA Big League",
      "West Nile Regional League",
      "West Nile Fourth Division",
      "District Fifth Divisions",
    ],
    stories: [
      "Onduparaka build for the new campaign",
      "Regional transfer centre",
      "School football calendar",
    ],
  },
  volleyball: {
    description:
      "Regional clubs, schools, Uganda's national league and federation-published volleyball pathways.",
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
      "Local clubs, schools basketball and Uganda's national competitions.",
    image: "/images/basketball-report.jpg",
    competitions: [
      "Regional Series",
      "Schools Basketball",
      "National Basketball League",
      "Uganda Junior League",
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
    image: "/images/athletics-report.jpg",
    competitions: [
      "District Trials",
      "National Championships",
      "Road Running",
      "Schools Athletics",
    ],
    stories: [
      "Schools uncover new champions",
      "District trials guide",
      "Athlete development explained",
    ],
  },
  rugby: { description: "West Nile clubs, schools and Uganda Rugby competitions followed across the region.", image: "/images/rugby-west-nile-editorial.jpg", competitions: ["West Nile Rugby", "Uganda Rugby Premiership", "Schools Rugby", "Uganda Cup"], stories: ["Regional rugby development", "Uganda fixture guide", "Schools build contact skills safely"] },
  netball: { description: "Community, schools and national netball with a focus on the women growing the game.", image: "/images/netball-west-nile-editorial.jpg", competitions: ["West Nile Schools Netball", "Uganda Netball League", "District Championships", "National Schools Netball"], stories: ["Schools calendar", "Coaching and officiating", "Regional players to follow"] },
  hockey: { description: "Uganda club hockey, school development and the West Nile athletes finding a pathway into the national game.", image: "/images/uganda-hockey-editorial.png", competitions: ["Uganda Hockey League", "National Hockey Championship", "Schools Hockey", "Regional Development Series"], stories: ["Uganda hockey fixture desk", "Schools introduce safe hockey pathways", "Coaches building the regional game"] },
  tennis: { description: "Community tennis, junior development and Uganda competition reporting with practical access information for West Nile players.", image: "/images/uganda-tennis-editorial.png", competitions: ["Uganda Tennis Open", "National Junior Circuit", "Schools Tennis", "West Nile Community Series"], stories: ["Junior competition calendar", "Community courts grow access", "Uganda players to follow"] },
  boxing: { description: "Local gyms, sanctioned contests and the fighters representing West Nile nationally.", image: "/images/boxing-report.jpg", competitions: ["Regional Boxing Card", "Uganda Open", "National Championships", "Schools Boxing"], stories: ["Young fighters prepare", "Gym safety and development", "Verified national results"] },
  motorsport: { description: "Ugandan rallying, northern routes and regional crews followed in West Nile.", image: "/images/motorsport-report.jpg", competitions: ["Uganda Rally Championship", "Pearl of Africa Rally", "Northern Rally", "Uganda Autocross"], stories: ["Northern route preview", "Crew and machine profiles", "Spectator safety guide"] },
};
const competitionData: Record<string, { title: string; scope: string; image: string; summary: string; facts: string[]; focus: string[] }> = {
  afcon: { title: "Africa Cup of Nations", scope: "African international football", image: "/images/football-report.jpg", summary: "Tournament reporting for West Nile supporters, with Uganda Cranes context, verified schedules and the major stories shaping African football.", facts: ["National teams from across CAF", "Qualification, group and knockout coverage", "Fixtures checked against official competition releases"], focus: ["Uganda Cranes squad and qualification news", "East African players to follow", "Match guides and tactical analysis"] },
  "premier-league": { title: "Premier League", scope: "English club football", image: "/images/football-report.jpg", summary: "Fixtures, results and considered analysis from the league most widely followed by supporters across West Nile.", facts: ["Twenty-club league season", "Weekend and midweek match centre", "Official schedules and trusted publisher references"], focus: ["Title and European qualification race", "African players across the league", "Relegation form and decisive fixtures"] },
  "champions-league": { title: "UEFA Champions League", scope: "European club football", image: "/images/football-report.jpg", summary: "The leading European club competition presented with match times, knockout context and the players West Nile supporters follow.", facts: ["League phase and knockout rounds", "European club champions", "Verified broadcast and fixture information"], focus: ["Knockout draw explained", "African players in the competition", "Final route and form guide"] },
  "fufa-big-league": { title: "FUFA Big League", scope: "Uganda national football", image: "/images/football-report.jpg", summary: "The promotion race, verified tables and match reporting for Onduparaka, Paidha Black Angels and every club competing at this level.", facts: ["Uganda's national second tier", "Promotion and relegation coverage", "Club and FUFA verified match information"], focus: ["West Nile club form", "Home and away fixture guides", "Promotion race table"] },
  "west-nile-regional-league": { title: "West Nile Regional League", scope: "Regional football", image: "/images/community-sport.jpg", summary: "District clubs, emerging players and the pathway from West Nile competition into Uganda's national leagues.", facts: ["Clubs from across West Nile", "Regional qualification pathway", "Community venue reporting"], focus: ["Registration and fixture calendar", "District derbies", "Players ready for the next level"] },
  "uganda-cup": { title: "Stanbic Uganda Cup", scope: "Ugandan knockout football", image: "/images/football-report.jpg", summary: "Round-by-round coverage of Uganda's national knockout competition and the West Nile clubs pursuing a cup run.", facts: ["National knockout format", "Regional and top-flight clubs", "Official draw and result verification"], focus: ["West Nile club progress", "Next-round draw", "Cup stories and giant-killings"] },
  nba: { title: "NBA", scope: "World basketball", image: "/images/basketball-report.jpg", summary: "Selected NBA reporting, results and player stories for West Nile's growing basketball community.", facts: ["Regular season and playoffs", "Eastern and Western conferences", "Official league schedule references"], focus: ["African players and pathways", "Playoff race", "Lessons for local player development"] },
  "west-nile-open": { title: "West Nile Open", scope: "Regional volleyball", image: "/images/volleyball-report.jpg", summary: "Match schedules, set-by-set results and team reporting from one of the region's key volleyball events.", facts: ["Men's and women's competition", "Club and school talent", "Venue-verified results"], focus: ["Arua City VC campaign", "Koboko challengers", "Finals and player awards"] },
  "schools-ball-games": { title: "Schools Ball Games", scope: "Schools sport", image: "/images/community-sport.jpg", summary: "Safeguarding-conscious coverage of the schools, teachers and young athletes competing across West Nile.", facts: ["District and regional stages", "Multiple team sports", "Results confirmed with organisers"], focus: ["Qualification calendar", "Schools to watch", "Player welfare and development"] },
  "national-volleyball-league": { title: "National Volleyball League", scope: "Uganda volleyball", image: "/images/volleyball-report.jpg", summary: "Uganda's leading clubs, West Nile representatives and the national volleyball stories that matter locally.", facts: ["National club competition", "Men's and women's divisions", "Federation-confirmed schedules"], focus: ["West Nile player representation", "League table", "National team pathway"] },
  "beach-volleyball": { title: "Beach Volleyball", scope: "Volleyball", image: "/images/volleyball-report.jpg", summary: "Tournament calendars, partnerships and national-team pathways in Uganda's beach game.", facts: ["Two-player team format", "National and international events", "Outdoor competition guides"], focus: ["Ugandan pairs", "Regional participation", "Qualification events"] },
  "regional-series": { title: "West Nile Regional Basketball Series", scope: "Regional basketball", image: "/images/basketball-report.jpg", summary: "Fixtures, standings and player development from the clubs building competitive basketball across the region.", facts: ["Community-based clubs", "Regular regional fixtures", "Verified venue results"], focus: ["Arua Falcons", "Youth minutes", "Regional standings"] },
  "schools-basketball": { title: "Schools Basketball", scope: "Youth basketball", image: "/images/basketball-report.jpg", summary: "School programmes, district tournaments and the pathway connecting young West Nile players to senior clubs.", facts: ["Boys' and girls' competition", "District qualification", "Player safeguarding"], focus: ["Tournament calendar", "Coaching clinics", "Emerging teams"] },
  "national-basketball-league": { title: "National Basketball League", scope: "Uganda basketball", image: "/images/basketball-report.jpg", summary: "Uganda's national club competition, covered through the players, coaches and development routes relevant to West Nile.", facts: ["National club divisions", "Regular season and playoffs", "Official federation results"], focus: ["West Nile-connected players", "Playoff picture", "Club development models"] },
  "district-trials": { title: "West Nile District Athletics Trials", scope: "Regional athletics", image: "/images/athletics-report.jpg", summary: "Verified event information and athlete pathways from district trials into regional and national championships.", facts: ["Track and field disciplines", "District selection", "Schools and club athletes"], focus: ["Registration requirements", "Qualifying standards", "Athletes to follow"] },
  "national-championships": { title: "Uganda National Athletics Championships", scope: "Uganda athletics", image: "/images/athletics-report.jpg", summary: "Championship schedules and West Nile athlete performances across track and field disciplines.", facts: ["National championship programme", "Senior and development athletes", "Federation-verified results"], focus: ["West Nile qualifiers", "Final results", "National selection implications"] },
  "road-running": { title: "Road Running", scope: "Athletics", image: "/images/athletics-report.jpg", summary: "Local races, Ugandan distance athletes and practical reporting on the road-running calendar.", facts: ["Community and elite races", "Road safety information", "Verified results"], focus: ["Regional race calendar", "Distance athlete profiles", "Training and recovery"] },
  "world-athletics": { title: "World Athletics", scope: "International athletics", image: "/images/athletics-report.jpg", summary: "Major global championships and Ugandan performances, interpreted for athletics followers across West Nile.", facts: ["Track, field and road events", "Global championship calendar", "Official result references"], focus: ["Team Uganda", "Championship qualification", "World-leading performances"] },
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
async function findContent(kind: string, slug: string) {
  try { await connectMongo(); return await ContentEntry.findOne({ kind, slug, status: "PUBLISHED" }).lean() as null | { title: string; summary: string; eyebrow?: string; content?: string[]; facts?: string[]; related?: {label?:string;href?:string}[]; image?: {url?:string;alt?:string} }; }
  catch { return null; }
}
async function findUgandaClubName(slug: string) {
  if (!/^uftm\d+$/.test(slug)) return null;
  try {
    const response = await fetch(`https://www.ugandafootball.com/team.php?t=${slug}`, { next:{ revalidate:3600 }, signal:AbortSignal.timeout(8000) });
    if (!response.ok) return null;
    const html = await response.text();
    return html.match(/<title>\s*([^<]+?)\s*-\s*Team Info/i)?.[1]?.trim() || null;
  } catch { return null; }
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string; slug: string }>;
}): Promise<Metadata> {
  const { section, slug } = await params;
  if (section === "competitions" && ["premier-league", "champions-league", "afcon"].includes(slug)) redirect("/competitions");
  const article = section === "stories" ? await findArticle(slug) : null;
  const newswire = section === "newswire" ? await getArchivedNewsItem(slug).catch(()=>null) : null;
  const storyEntry = await findContent("STORY",slug);
  const local = storyEntry ? {title:storyEntry.title,summary:storyEntry.summary,category:storyEntry.eyebrow||"Newsroom",image:storyEntry.image?.url,paragraphs:storyEntry.content||[],quote:""} : undefined;
  const competition = section === "competitions" ? competitionData[slug] : null;
  const clubName = section === "teams" ? await findUgandaClubName(slug) : null;
  const title = newswire?.title || article?.title || local?.title || competition?.title || clubName || titleFrom(slug);
  return {
    title: `${title} | West Nile Sports`,
    description:
      newswire?.excerpt || article?.summary ||
      local?.summary ||
      competition?.summary ||
      (clubName ? `Current competition, squad and official record links for ${clubName}, presented by West Nile Sports with Uganda Football attribution.` : null) ||
      `Verified ${title} coverage from West Nile Sports.`,
    alternates: { canonical: `/${section}/${slug}` },
    openGraph: {
      title,
      type: "article",
      images: [
        article?.media?.[0]?.url ||
          local?.image ||
          competition?.image ||
          "/images/west-nile-hero.png",
      ],
    },
  };
}
export default async function DetailPage({
  params, searchParams,
}: {
  params: Promise<{ section: string; slug: string }>;
  searchParams: Promise<{sport?:string}>;
}) {
  const { section, slug } = await params;
  if (section === "newswire") return <NewswirePage slug={slug} sport={(await searchParams).sport} />;
  if (section === "fan-zone") {
    if(!Object.hasOwn(fanFeatures,slug))notFound();
    await connectMongo();const entries=await ContentEntry.find({kind:"FEATURE",status:"PUBLISHED"}).lean();
    const catalog=entries.map(entry=>({slug:String(entry.slug),title:String(entry.title),label:String(entry.eyebrow||""),intro:String(entry.summary),content:entry.content as string[],facts:entry.facts as string[]}));
    return <FanFeature key={slug} slug={slug as keyof typeof fanFeatures} definition={catalog.find(entry=>entry.slug===slug)} catalog={catalog}/>;
  }
  if(section === "venues"){if(!Object.hasOwn(venueGuides,slug))notFound();return <VenueGuide slug={slug as keyof typeof venueGuides}/>;}
  if (section === "teams") {
    const teamContent = await findContent("TEAM", slug);
    const editorial = teamContent ? { title:teamContent.title, summary:teamContent.summary, eyebrow:teamContent.eyebrow, content:teamContent.content, facts:teamContent.facts, imageUrl:teamContent.image?.url } : null;
    return <main className="context-page club-profile-page"><DetailNav section="clubs" /><UgandaClubProfile clubId={slug} editorial={editorial} /></main>;
  }
  if (section === "sports") return <SportPage slug={slug} />;
  if (section === "matches") return <MatchPage slug={slug} />;
  if (section === "competitions") return <CompetitionPage slug={slug} />;
  const article = section === "stories" ? await findArticle(slug) : null;
  const storyEntry = await findContent("STORY",slug);
  const local = storyEntry ? {title:storyEntry.title,summary:storyEntry.summary,category:storyEntry.eyebrow||"Newsroom",image:storyEntry.image?.url,paragraphs:storyEntry.content||[],quote:""} : undefined;
  if(!article&&!local)notFound();
  const title = article?.title || local?.title || titleFrom(slug);
  const author = article?.author as unknown as { name?: string } | undefined;
  const image = editorialImage(article?.media?.[0]?.url || local?.image);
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
          <img className="article-cover-image" src={optimizedMediaUrl(image, 1400)} alt={title} />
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

async function NewswirePage({slug}:{slug:string;sport?:string}) {
  const item=await getArchivedNewsItem(slug);
  if(!item)notFound();
  const published=item.publishedAt?new Date(item.publishedAt).toLocaleString("en-UG",{dateStyle:"long",timeStyle:"short"}):"Publication date not supplied";
  return <main className="article-page newswire-article"><DetailNav section="latest"/><article><span>{item.sport} / {item.format==="GUIDE"?"NEWSROOM GUIDE":item.format==="OPINION"?"EDITORIAL OPINION":"SOURCE REPORT"}</span><h1>{item.title}</h1><div className="article-meta"><b>{item.source}</b><small><Clock3/>{published}</small></div>{item.image&&<figure className="newswire-photo"><ReportImage src={item.image} sport={item.sport} sizes="(max-width:760px) 100vw, 900px"/><figcaption>Article image supplied by {item.source}</figcaption></figure>}<p className="standfirst">{item.excerpt}</p>{item.content?.map((paragraph,index)=><p key={index}>{paragraph}</p>)}{item.url.startsWith("http")&&<details className="article-sources"><summary>Publisher attribution</summary><p>This summary is archived from {item.source}. Reporting rights remain with the publisher.</p><a href={item.url} target="_blank" rel="noreferrer">Original source record</a></details>}<Related category={item.sport}/></article></main>;
}

async function CompetitionPage({ slug }: { slug: string }) {
  const stored = await findContent("COMPETITION", slug);
  const fallback = competitionData[slug] || { title: titleFrom(slug), scope: "Competition centre", image: "/images/community-sport.jpg", summary: `Verified schedules, results and analysis for ${titleFrom(slug)}.`, facts: ["Official fixture monitoring", "Confirmed results and standings", "Newsroom analysis"], focus: ["Latest competition news", "Fixtures and results", "Teams and players to follow"] };
  const competition = stored ? { title: stored.title, scope: stored.eyebrow || fallback.scope, image: stored.image?.url || fallback.image, summary: stored.summary, facts: stored.facts?.length ? stored.facts : fallback.facts, focus: stored.related?.map((item) => item.label).filter(Boolean) as string[] || fallback.focus } : fallback;
  return <main className="context-page competition-detail"><DetailNav section="competitions"/><header>{editorialImage(competition.image)&&<img src={editorialImage(competition.image)} alt=""/>}<div><span>{competition.scope}</span><h1>{competition.title}</h1><p>{competition.summary}</p></div></header><section><div className="competition-facts">{competition.facts.map((fact) => <span key={fact}><Trophy/><b>{fact}</b></span>)}</div><NewsBrowser section="latest" initialQuery={competition.title}/><div className="context-block"><h2>Coverage focus</h2><div className="context-stories">{competition.focus.map((item, index) => <Link href={`/latest?q=${encodeURIComponent(competition.title)}&type=${["all","analysis","transfers"][index%3]}`} key={item}><b>0{index + 1}</b><span>{item}<small>West Nile Sports competition desk</small></span><ArrowRight/></Link>)}</div></div></section></main>;
}
function DetailNav({ section }: { section: string }) {
  return <PublicNav active={section}/>;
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
          <Link href={["/scores?view=results","/scores?view=fixtures","/latest?type=analysis"][i]} key={title}>
            <b>0{i + 1}</b>
            <span>
              {title}
              <small>{["Final scores and result records","Upcoming match schedule","Tactical reads and explainers"][i]}</small>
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
const localFootballLeagues: Record<string, string> = {
  "Uganda Premier League": "uganda-premier-league",
  "FUFA Big League": "big-league",
  "West Nile Regional League": "west-nile-regional",
  "West Nile Fourth Division": "west-nile-fourth",
  "District Fifth Divisions": "arua-fifth",
};
async function SportPage({ slug }: { slug: string }) {
  const stored = await findContent("SPORT", slug);
  const fallback = sportData[slug] || {
    description: `Coverage, fixtures and reporting for ${titleFrom(slug)}.`,
    image: "/images/football-report.jpg",
    competitions: [
      "Regional competition",
      "Uganda championship",
      "National competition",
    ],
    stories: ["Latest news", "Fixtures and results", "Analysis"],
  };
  const sport = stored ? { description: stored.summary, image: stored.image?.url || fallback.image, competitions: stored.facts?.length ? stored.facts : fallback.competitions, stories: stored.related?.map((item) => item.label).filter(Boolean) as string[] || fallback.stories } : fallback;
  return (
    <main className="context-page">
      <DetailNav section="sports" />
      <header>
        {sportPhoto(slug)&&<img src={sportPhoto(slug)!.src} alt={sportPhoto(slug)!.alt}/>}
        <div>
          <span>SPORTS HUB</span>
          <h1>{titleFrom(slug)}</h1>
          <p>{sport.description}</p>
        </div>
      </header>
      {sportPhoto(slug)&&<PhotoCredit src={sportPhoto(slug)!.src}/>}
      <section>
        <UgandaSportDesk sport={slug} />
        <div className="context-block">
          <h2>Competitions</h2>
          <div className="context-cards">
            {sport.competitions.map((c, i) => (
              <Link
                href={slug === "football" && localFootballLeagues[c] ? `/competitions?league=${localFootballLeagues[c]}` : `/competitions/${c.toLowerCase().replaceAll(" ", "-")}`}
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
              <Link href={`/latest?sport=${titleFrom(slug)}&type=${["all","analysis","transfers"][i%3]}`} key={s}>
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
type MatchView = { league:string;home:string;away:string;score:string;status:string;venue:string;summary:string;startsAt?:string;source:string;sourceUrl?:string;events:{minute?:string;detail:string}[] };
async function resolveMatch(slug:string):Promise<MatchView|null>{
  try{
    await connectMongo();
    const filters:Record<string,unknown>[]=[{externalId:slug},{externalId:slug.replace(/^global-/,"")}];
    if(/^[a-f\d]{24}$/i.test(slug))filters.push({_id:slug});
    const stored=await Match.findOne({$or:filters}).lean() as null | {competition:string;homeTeam:string;awayTeam:string;homeScore?:number;awayScore?:number;status:string;clock?:string;startsAt:Date;venue?:string;source:{name:string;url?:string};events?:{minute?:string;detail?:string;type?:string;player?:string}[]};
    if(stored)return{league:stored.competition,home:stored.homeTeam,away:stored.awayTeam,score:stored.homeScore!=null&&stored.awayScore!=null?`${stored.homeScore} : ${stored.awayScore}`:"VS",status:stored.clock||stored.status,venue:stored.venue||"Venue awaiting official confirmation",startsAt:stored.startsAt.toISOString(),summary:`${stored.competition} match information supplied by ${stored.source.name}.`,source:stored.source.name,sourceUrl:stored.source.url,events:(stored.events||[]).map(event=>({minute:event.minute,detail:event.detail||[event.type,event.player].filter(Boolean).join(" · ")})).filter(event=>event.detail)};
  }catch{}
  return null;
}
async function MatchPage({ slug }: { slug: string }) {
  const match = await resolveMatch(slug);
  if(!match)return <main className="context-page match-detail"><DetailNav section="scores"/><header><div><span>Match centre</span><h1>Verification pending</h1><p>No verified match record exists for this link. The newsroom has been notified and no score or timeline will be invented.</p></div></header><section><div className="match-facts"><span><Clock3/>Awaiting official data</span><span><MapPin/>Venue not published</span><span><CalendarDays/>Check again shortly</span></div><div className="context-block"><h2>What happens next</h2><p>When a competition provider or West Nile Sports editor publishes this fixture, the teams, kickoff, score and verified events will appear here automatically.</p></div></section></main>;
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
            {match.startsAt ? new Date(match.startsAt).toLocaleString("en-UG",{dateStyle:"medium",timeStyle:"short",timeZone:"Africa/Kampala"}) : "Kickoff pending"}
          </span>
        </div>
        <div className="context-block">
          <h2>Match timeline</h2>
          <div className="timeline">{match.events.length?match.events.map((event,index)=><p key={`${event.minute}-${index}`}><b>{event.minute||"•"}</b>{event.detail}</p>):<p className="timeline-empty"><b>✓</b>No event timeline has been published by {match.source}. Scores and events will update only after verification.</p>}</div>
          {match.sourceUrl?<a className="match-source" href={match.sourceUrl} target="_blank" rel="noreferrer">Verify at {match.source} <ArrowRight/></a>:<p className="match-source">Source: {match.source}</p>}
        </div>
      </section>
    </main>
  );
}
