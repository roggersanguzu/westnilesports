/* eslint-disable @next/next/no-img-element, react/no-unescaped-entities */
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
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
import { ContentEntry } from "@/models/ContentEntry";
import { Match } from "@/models/Match";
import { optimizedMediaUrl } from "@/lib/media";
import {VenueGuide,venueGuides} from "@/components/SectionDestinations";
import {fanFeatures} from "@/lib/fanFeatures";
import {supportedNewsSports} from "@/lib/newsLinks";
import NewsBrowser from "@/components/NewsBrowser";
import FanFeature from "@/components/FanFeature";
import UgandaClubProfile from "@/components/UgandaClubProfile";
import UgandaSportDesk from "@/components/UgandaSportDesk";
import { getLocalNews, type LocalNewsItem } from "@/lib/localNews";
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
  "women-sport-west-nile": { category: "Women in sport", title: "The women changing the shape of sport in West Nile", summary: "Players, coaches and officials are opening stronger routes into competitive sport across the region.", image: "/images/volleyball-report.jpg", paragraphs: ["Women's teams are expanding the competitive calendar across football, volleyball, basketball and athletics.", "Coaches say consistent fixtures, safe facilities and visible leadership roles are essential to retaining talented players.", "Our newsroom will follow verified competitions and profile the people building lasting opportunities in every district."], quote: "A strong sporting region gives girls and women a clear place to compete, coach and lead." },
  "district-football-pyramid": { category: "League guide", title: "How West Nile's district football pyramid works", summary: "A practical guide to the competitions connecting district clubs with Uganda's national football structure.", image: "/images/community-sport.jpg", paragraphs: ["The FUFA Big League is Uganda's second division, while regional competitions form the third level of the men's football pyramid.", "Fourth Division football sits below the regional level. District associations can organise fifth division competitions that give community clubs a formal route into the structure.", "West Nile Sports tracks published fixtures, results and tables for the Big League, West Nile Regional League, Fourth Division and each district fifth division. Where no official record is available, the competition remains clearly marked for newsroom verification."], quote: "Local football becomes stronger when every club can see the next step in the pathway." },
  "international-weekend-guide": { category: "World sport", title: "The international sporting weekend", summary: "The major fixtures, broadcast windows and stories followed by supporters across West Nile.", image: "/images/football-report.jpg", paragraphs: ["The weekend programme brings together leading club football, basketball, rugby and motorsport events.", "Fixture times can change, so schedules are checked against official competitions and established publishers before publication.", "West Nile Sports adds local context, including African players, Ugandan interests and the conversations shaping supporter communities."], quote: "Global coverage is most useful when it is accurate, attributed and connected to the audience it serves." },
  "regional-league-registration": { category: "Regional football", title: "West Nile Regional League registration opens", summary: "Clubs prepare their documentation, player lists and venue requirements for the new regional campaign.", image: "/images/community-sport.jpg", paragraphs: ["Participating clubs are expected to complete competition and player registration requirements before the published deadline.", "Team officials should use the formal organiser channels for fees, eligibility guidance and document submission.", "Confirmed dates and official notices will be reflected in the West Nile Sports competition centre."], quote: "Clear registration protects clubs, players and the integrity of the competition." },
  "west-nile-football-new-season": { category: "Football", title: "West Nile clubs set priorities for the new season", summary: "Recruitment, preparation and youth development lead the agenda across the region.", image: "/images/football-report.jpg", paragraphs: ["Clubs are balancing immediate competition targets with the need to create reliable development structures.", "Pre-season programmes place fitness, squad depth and home support at the centre of preparations.", "West Nile Sports will track confirmed transfers, fixtures and official squad announcements."], quote: "A successful season is built through planning long before the opening whistle." },
  "calvary-big-league": { category: "FUFA Big League", title: "Calvary prepare for the demands of the Big League", summary: "The club's campaign depends on home form, squad availability and disciplined performances away.", image: "/images/football-report.jpg", paragraphs: ["Calvary's technical staff are preparing the squad for a schedule that rewards consistency and recovery.", "Regional support provides an important advantage, but away results will remain central to the club's ambitions.", "Fixtures, results and table movement will be updated from official competition information."], quote: "Consistency across the full calendar separates promotion contenders from the chasing group." },
  "school-championships": { category: "Schools sport", title: "Schools championship calendar puts development first", summary: "District competition gives young players a structured route to regional selection.", image: "/images/community-sport.jpg", paragraphs: ["Schools are coordinating preparation around academic schedules and district qualification events.", "Organisers have emphasised eligibility, safeguarding and accurate registration for every participant.", "Our grassroots desk will publish confirmed venues, dates and results as organisers release them."], quote: "School sport should combine serious competition with safety, learning and opportunity." },
  "transfer-centre": { category: "Transfer centre", title: "West Nile transfer centre", summary: "Confirmed player movement, club announcements and squad registration in one responsible tracker.", image: "/images/football-report.jpg", paragraphs: ["Only completed transfers and attributable club statements are presented as confirmed.", "Negotiations and supporter claims remain clearly labelled until clubs or competition officials provide verification.", "The tracker covers regional clubs and West Nile players moving through Uganda's national game."], quote: "Accuracy matters more than speed when a report can affect a player's career." },
  "west-nile-boxing-future": { category: "Boxing", title: "West Nile's young fighters prepare for the national stage", summary: "Local gyms are connecting disciplined training with safer routes into recognised competition.", image: "/images/boxing-report.jpg", paragraphs: ["Coaches are focusing on conditioning, technical fundamentals and responsible weight management.", "Access to sanctioned bouts and qualified officials remains vital for long-term athlete development.", "Verified cards and results will be published through the boxing desk."], quote: "Good boxing development begins with safety, discipline and qualified coaching." },
  "northern-rally-preview": { category: "Motorsport", title: "Rally crews prepare for the demanding northern route", summary: "Crews, machines and spectator safety define the build-up to the next regional event.", image: "/images/motorsport-report.jpg", paragraphs: ["Teams are completing mechanical preparation and route planning ahead of competition.", "Spectators should use designated viewing areas and follow marshal instructions throughout the event.", "The motorsport desk will carry confirmed entries, stage information and official results."], quote: "The strongest rally weekend combines competition, organisation and spectator safety." },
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
  const newswire = section === "newswire" ? (await getLocalNews()).items.find((item) => item.id === slug) : null;
  const local = storyData[slug];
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
  if (section === "fan-zone") { if(!Object.hasOwn(fanFeatures,slug))notFound();return <FanFeature key={slug} slug={slug as keyof typeof fanFeatures} />; }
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
  const local = storyData[slug];
  if(!article&&!local)notFound();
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

async function NewswirePage({slug,sport}:{slug:string;sport?:string}) {
  const payload=await getLocalNews(sport && supportedNewsSports.includes(sport)?sport:undefined);
  const item=payload.items.find((entry)=>entry.id===slug) as LocalNewsItem|undefined;
  if(!item)return <main className="article-page"><DetailNav section="latest"/><article><span>UGANDA SPORTS NEWSWIRE</span><h1>Update no longer available</h1><p className="standfirst">This syndicated record is no longer present in the publisher's current feed. West Nile Sports does not invent or retain an unverified copy.</p><Related category="Uganda sport"/></article></main>;
  const published=item.publishedAt&&!Number.isNaN(Date.parse(item.publishedAt))?new Date(item.publishedAt).toLocaleString("en-UG",{dateStyle:"long",timeStyle:"short"}):"Latest published update";
  return <main className="article-page newswire-article"><DetailNav section="latest"/><article><span>{item.sport}</span><h1>{item.title}</h1><div className="article-meta"><b>West Nile Sports source desk</b><small><Clock3/>{published}</small></div><div className="newswire-source-mark"><i>{item.source.split(/\s+/).map((word)=>word[0]).join("").slice(0,3)}</i><span><small>ATTRIBUTED PUBLISHER</small><b>{item.source}</b></span></div><p className="standfirst">{item.excerpt||`A current ${item.sport.toLowerCase()} update published by ${item.source}.`}</p><p>This card was created automatically from the publisher's public feed and cleaned for readability. West Nile Sports presents the headline and short source summary for discovery; reporting rights remain with the named publisher.</p><aside className="article-sources"><b>Source record</b><a href={item.url} target="_blank" rel="noreferrer">Read the complete report at {item.source}</a></aside><Related category={item.sport}/></article></main>;
}
async function CompetitionPage({ slug }: { slug: string }) {
  const stored = await findContent("COMPETITION", slug);
  const fallback = competitionData[slug] || { title: titleFrom(slug), scope: "Competition centre", image: "/images/community-sport.jpg", summary: `Verified schedules, results and analysis for ${titleFrom(slug)}.`, facts: ["Official fixture monitoring", "Confirmed results and standings", "Newsroom analysis"], focus: ["Latest competition news", "Fixtures and results", "Teams and players to follow"] };
  const competition = stored ? { title: stored.title, scope: stored.eyebrow || fallback.scope, image: stored.image?.url || fallback.image, summary: stored.summary, facts: stored.facts?.length ? stored.facts : fallback.facts, focus: stored.related?.map((item) => item.label).filter(Boolean) as string[] || fallback.focus } : fallback;
  return <main className="context-page competition-detail"><DetailNav section="competitions"/><header><img src={competition.image} alt=""/><div><span>{competition.scope}</span><h1>{competition.title}</h1><p>{competition.summary}</p></div></header><section><div className="competition-facts">{competition.facts.map((fact) => <span key={fact}><Trophy/><b>{fact}</b></span>)}</div><NewsBrowser section="latest" initialQuery={competition.title}/><div className="context-block"><h2>Coverage focus</h2><div className="context-stories">{competition.focus.map((item, index) => <Link href={`/latest?q=${encodeURIComponent(competition.title)}&type=${["all","analysis","transfers"][index%3]}`} key={item}><b>0{index + 1}</b><span>{item}<small>West Nile Sports competition desk</small></span><ArrowRight/></Link>)}</div></div></section></main>;
}
function DetailNav({ section }: { section: string }) {
  return (
    <nav>
      <Link href="/">
        <ArrowLeft />
        West Nile Sports
      </Link>
      <Link href={`/${section}`}>{titleFrom(section)}</Link>
      <div id="preference-slot" aria-label="Theme and language controls" />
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
        <img src={optimizedMediaUrl(sport.image, 1600)} alt="" />
        <div>
          <span>SPORTS HUB</span>
          <h1>{titleFrom(slug)}</h1>
          <p>{sport.description}</p>
        </div>
      </header>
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
