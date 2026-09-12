import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import { connectMongo } from "@/lib/mongodb";
import { ContentEntry } from "@/models/ContentEntry";
import { Article } from "@/models/Article";
import { optimizedMediaUrl } from "@/lib/media";
import {FanHub,CompetitionDirectory,VenueDirectory} from "@/components/SectionDestinations";
import NewsBrowser from "@/components/NewsBrowser";
import LocalLeagueCentre from "@/components/LocalLeagueCentre";
import UgandaClubDirectory from "@/components/UgandaClubDirectory";

type Card = { label: string; title: string; summary: string; href: string; image: string };

const reporting: Card[] = [
  { label: "Football", title: "Onduparaka shape the next phase of their promotion campaign", summary: "Squad availability, recent form and the fixtures that will define the Caterpillars' run-in.", href: "/stories/onduparaka-season-drive", image: "/images/football-report.jpg" },
  { label: "Volleyball", title: "Arua City finals deliver a night to remember", summary: "The decisive rallies, standout performers and supporter energy from the West Nile Open.", href: "/stories/arua-volleyball-finals", image: "/images/volleyball-report.jpg" },
  { label: "Athletics", title: "School athletics is building the region's next wave", summary: "How coaches in Arua, Nebbi and Moyo are helping young runners move from school meets to national competition.", href: "/stories/schools-athletics-future", image: "/images/athletics-report.jpg" },
  { label: "Basketball", title: "Arua Falcons put youth development at the centre", summary: "Inside a long-term programme connecting community courts, schools and senior competition.", href: "/stories/basketball-arua-falcons", image: "/images/basketball-report.jpg" },
  { label: "Boxing", title: "West Nile's young fighters prepare for the national stage", summary: "Training camps, weight targets and the coaches guiding the region's emerging talent.", href: "/stories/west-nile-boxing-future", image: "/images/boxing-report.jpg" },
  { label: "Motorsport", title: "Rally crews ready for the demanding northern route", summary: "A guide to the crews, machines and spectator points ahead of the next regional event.", href: "/stories/northern-rally-preview", image: "/images/motorsport-report.jpg" },
];

const fanCards: Card[] = [
  { label: "Fan debate", title: "Hot Take Battles", summary: "Make a case on the week's biggest question and let verified supporters vote.", href: "/fan-zone/hot-takes", image: "/images/community-sport.jpg" },
  { label: "Match reaction", title: "Fan Voice", summary: "Record a short post-match response for review by the community desk.", href: "/fan-zone/voice", image: "/images/football-report.jpg" },
  { label: "Supporter profile", title: "Loyalty Badges", summary: "Follow your club, take part responsibly and build a visible supporter record.", href: "/fan-zone/badges", image: "/images/volleyball-report.jpg" },
];

const sportCards: Card[] = [
  ["Football", "Fixtures, tables and reporting from West Nile clubs.", "football-report.jpg"],
  ["Volleyball", "Regional leagues, schools competition and national representation.", "volleyball-report.jpg"],
  ["Basketball", "Community courts, club programmes and Uganda's national game.", "basketball-report.jpg"],
  ["Athletics", "Track, road and field coverage from schools to elite level.", "athletics-report.jpg"],
  ["Rugby", "West Nile clubs, schools rugby and Uganda national pathways.", "rugby-west-nile-editorial.jpg"],
  ["Netball", "District competition, school programmes and Uganda's national game.", "netball-west-nile-editorial.jpg"],
  ["Hockey", "Uganda club hockey, youth development and national competition.", "uganda-hockey-editorial.png"],
  ["Tennis", "Community courts, junior pathways and Uganda tournament reporting.", "uganda-tennis-editorial.png"],
  ["Boxing", "Local fighters, training camps and verified results.", "boxing-report.jpg"],
  ["Motorsport", "Ugandan rallying, northern routes and regional crews.", "motorsport-report.jpg"],
].map(([title, summary, image]) => ({ label: "Sport desk", title, summary, href: `/sports/${title.toLowerCase()}`, image: `/images/${image}` }));

const copy: Record<string, [string, string, string]> = {
  latest: ["Newsroom", "Latest reporting", "The newest verified reports, match developments and original analysis from West Nile Sports."],
  local: ["Our region", "West Nile sport", "Reporting from Arua, Nebbi, Moyo, Yumbe, Koboko, Adjumani, Maracha, Pakwach and Zombo."],
  competitions: ["From the Big League to every district", "West Nile league centre", "Verified results, fixtures, tables and club movement across the football pyramid serving West Nile supporters."],
  scores: ["Live match centre", "Scores and fixtures", "Verified local match events, upcoming fixtures and final results, arranged vertically for every screen."],
  tables: ["Competition centre", "Tables and standings", "Current position, form and promotion races from the competitions followed across West Nile."],
  trending: ["Most read", "What West Nile is reading", "The reports drawing the strongest verified readership across the publication today."],
  sports: ["Every game matters", "Explore every sport", "One home for West Nile competitions, local athletes and Uganda's national sporting pathways."],
  clubs: ["Uganda club directory", "Clubs from every region", "Search current teams across Uganda's national and regional football structure, with district, competition and squad records linked to their published sources."],
  "fan-zone": ["Built for supporters", "The West Nile fan zone", "A responsible, moderated space for predictions, reactions, club loyalty and supporter debate."],
  grassroots: ["Future champions", "Schools and grassroots", "The teachers, coaches, academies and organisers creating the region's sporting future."],
  venues: ["Matchday guide", "Grounds across West Nile", "Arrival guidance, facilities and supporter information for the venues at the heart of regional sport."],
  about: ["Independent regional journalism", "About West Nile Sports", "A newsroom built to report every game with accuracy, context and respect for the communities involved."],
  contributors: ["From every district", "Contributor network", "Join the photographers, reporters and analysts helping trusted West Nile sport reach a wider audience."],
  advertise: ["Reach the region", "Partnerships and advertising", "Campaigns for organisations that want to support credible sport journalism and active local communities."],
  privacy: ["Your information", "Privacy policy", "How we collect, protect and use account, newsletter and community participation data."],
  terms: ["Using the platform", "Terms of use", "The rules that protect readers, contributors, clubs and the integrity of the community."],
  cookies: ["Site preferences", "Cookie policy", "How session, language and theme preferences are stored to keep the service secure and useful."],
  "editorial-policy": ["Trust and accountability", "Editorial policy", "Our standards for sourcing, corrections, attribution, community media and advertising independence."],
};

const policy: Record<string, string[]> = {
  about: ["West Nile Sports prioritises original local reporting and treats the region as a sporting community worthy of consistent, professional coverage.", "Competition information is checked with clubs, district associations, organisers, venue reporters and FUFA competition records."],
  contributors: ["Contributors can submit verified reports, original photographs and match information through a role-based newsroom account.", "Every submission is reviewed before publication. Copyright, consent, safeguarding and source transparency are mandatory."],
  advertise: ["Campaigns can align with sports and supporter interests without influencing editorial decisions.", "Contact the partnerships desk for inventory, audience information and responsible sponsorship opportunities."],
  privacy: ["We collect only the account and participation data needed for logins, preferences, moderation and personalised coverage.", "Passwords are stored as secure hashes. We do not publish private contact information or sell supporter account data."],
  terms: ["Users may not submit abuse, impersonation, unlawful material or media they do not have permission to share.", "Editorial and moderation decisions may be reviewed to protect sporting participants and the wider community."],
  cookies: ["Essential cookies maintain secure sessions. Local browser storage remembers theme and language choices.", "Analytics and non-essential services should only be enabled with appropriate notice and consent."],
  "editorial-policy": ["Reports distinguish confirmed facts from comment. Anonymous sourcing requires a clear public-interest reason and editorial review.", "Material errors are corrected promptly. Sponsored work is labelled and does not determine newsroom conclusions."],
};

export default async function SectionPage({ params, searchParams }: { params: Promise<{ section: string }>; searchParams: Promise<{ league?: string; view?: string; type?: string; q?: string; sport?: string; team?:string }> }) {
  const { section } = await params;
  if (section === "international") redirect("/competitions");
  const { league, view, type, q, sport, team } = await searchParams;
  type StoredSection = { eyebrow?: string; title: string; summary: string; content?:string[]; image?: {url?:string} };
  let stored: StoredSection | null = null;
  let publishedCards: Card[] = [];
  try {
    await connectMongo();
    stored = await ContentEntry.findOne({kind:"SECTION",slug:section,status:"PUBLISHED"}).lean() as StoredSection | null;
    if (["local","latest","trending"].includes(section)) {
      const articles = await Article.find({status:"PUBLISHED",...(section === "local" ? {category:{$not:/world|international/i}} : {})}).sort(section === "trending" ? {views:-1,publishedAt:-1} : {publishedAt:-1}).limit(50).lean() as unknown as {slug:string;category:string;title:string;summary:string;media?:{url:string}[]}[];
      publishedCards = articles.map((article) => ({label:article.category,title:article.title,summary:article.summary,href:`/stories/${article.slug}`,image:optimizedMediaUrl(article.media?.[0]?.url || "/images/community-sport.jpg",720)}));
    }
  } catch {}
  if(!copy[section]&&!stored)notFound();
  const fallback = copy[section] ?? ["West Nile Sports", section.replaceAll("-", " "), "Focused reporting and practical information from the West Nile Sports newsroom."];
  const newsCopy:Record<string,[string,string,string]>={breaking:["NEWS AS IT DEVELOPS","Breaking news","Developing stories labelled as breaking by the newsroom or source. Only matching reports appear here."],analysis:["BEYOND THE SCORELINE","Analysis & explainers","Reporting that looks at tactics, decisions and the wider game. This desk contains analysis-labelled coverage."],opinion:["A POINT OF VIEW","Opinion","Comment and opinion from named sources. Views are distinct from match reports and confirmed results."],transfers:["THE TRANSFER DESK","Moves. Contracts. New chapters.","Follow signings and squad movement. A report is not a confirmed registration; check the status in each source summary."]};
  const leagueNames:Record<string,string>={"uganda-premier-league":"Uganda Premier League","big-league":"FUFA Big League","west-nile-regional":"West Nile Regional League","west-nile-fourth":"West Nile Fourth Division","arua-fifth":"District Fifth Divisions"};
  const matchCopy:Record<string,[string,string,string]>={live:["MATCH CENTRE","Live now","Follow active match records. A scheduled kickoff alone does not confirm that a match is live."],fixtures:["PLAN YOUR MATCHDAY","Upcoming fixtures","Published schedules for the next matchday. Select a match to open its details here."],results:["AFTER THE FINAL WHISTLE","Results & scorecards","Final scores and published match records. Select a result for its details."]};
  const tailored = (section==="scores" ? matchCopy[view||"results"] : section==="competitions"&&league ? ["COMPETITION DESK",leagueNames[league]||league.replaceAll("-"," "),"Fixtures, results and standings for this competition."] : undefined) || newsCopy[type||""] || (sport ? [sport.toUpperCase()+" DESK",sport+" reporting","A dedicated view of Uganda "+sport.toLowerCase()+" coverage."] : q ? ["YOUR COVERAGE SEARCH",q,"Reports matching "+q+" from the region and Uganda’s sporting community."] : fallback);
  const [eyebrow, title, intro] = stored && !type && !sport && !q && !(section==="scores"&&view) && !(section==="competitions"&&league) ? [stored.eyebrow || fallback[0], stored.title, stored.summary] : tailored;
  const cards = publishedCards.length ? publishedCards : section === "fan-zone" ? fanCards : section === "sports" ? sportCards : reporting;
  return <main className="section-landing">
    <nav><Link href="/"><ArrowLeft /> Back to West Nile Sports</Link><span>Independent sport journalism</span><div id="preference-slot" aria-label="Theme and language controls" /></nav>
    <header><div><span>{eyebrow}</span><h1>{title}</h1><p>{intro}</p></div><Image src={stored?.image?.url || (section === "fan-zone" ? "/images/community-sport.jpg" : section === "clubs" ? "/images/west-nile-football-hero-v2.png" : "/images/west-nile-multisport-editorial.png")} alt="West Nile sport coverage" fill priority sizes="100vw" /></header>
    {["latest", "local", "trending", "grassroots"].includes(section) ? <NewsBrowser key={`${section}-${type}-${q}-${sport}`} section={section} initialType={type} initialQuery={q} sport={sport} /> : section === "fan-zone" ? <FanHub/> : section === "venues" ? <VenueDirectory/> : section === "competitions" && !league ? <CompetitionDirectory/> : section === "clubs" ? <UgandaClubDirectory /> : ["competitions", "scores", "tables"].includes(section) ? <LocalLeagueCentre key={`${league}-${view}-${section}`} initialLeague={league} initialTeam={team} initialTab={section === "tables" ? "standings" : section === "scores" && ["live", "fixtures", "results", "standings"].includes(view || "") ? view : section === "scores" ? "results" : "summary"} /> : policy[section] ? <article className="section-policy">{(stored?.content?.length?stored.content:policy[section]).map((text) => <p key={text}>{text}</p>)}<Link href="/contact">Contact our team <ArrowRight /></Link></article> :
      <section className="section-card-grid">{cards.map((card) => <Link href={card.href} className="section-card" key={card.href}><div><Image src={card.image} alt="" fill sizes="(max-width: 760px) 100vw, 33vw" /></div><span>{card.label}</span><h2>{card.title}</h2><p>{card.summary}</p><b>Open coverage <ArrowRight /></b></Link>)}</section>}
    {section === "venues" && <aside className="section-note"><MapPin /> Venue details are checked with organisers before matchday. Confirm late access changes with the host club.</aside>}
  </main>;
}
