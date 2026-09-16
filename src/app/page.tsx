"use client";
/* eslint-disable @next/next/no-html-link-for-pages, react/no-unescaped-entities */

import Image from "next/image";
import ReportImage from "@/components/ReportImage";
import SportSymbol from "@/components/SportSymbol";
import PhotoCredit from "@/components/PhotoCredit";
import {editorialImage,heroPhoto,sportPhoto} from "@/lib/editorialMedia";
import {homepageFeed} from "@/lib/homepageFeed";
import {newsHref} from "@/lib/newsLinks";
import { optimizedMediaUrl } from "@/lib/media";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Bell,
  ChevronDown,
  ChevronRight,
  Clock3,
  Eye,
  Flame,
  Headphones,
  Mail,
  MapPin,
  Menu,
  Mic2,
  Play,
  Radio,
  Search,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from "lucide-react";

type MatchItem = { id:string;sport:string;league:string;state:string;clock:string;home:string;away:string;a:string;b:string;sa:string;sb:string;source:string;href?:string };
type FeedItem = { image?:string;id:string;source:string;sport:string;title:string;excerpt:string;url:string;publishedAt:string };
type HeroContent = { eyebrow:string;title:string;summary:string;image:string;href:string };
type StandingItem = { position:string;team:string;played:string;difference:string;points:string };
const initialMatches: MatchItem[] = [];

const readableFeedText = (value: string) => value
  .replace(/&lt;/gi, "<").replace(/&gt;/gi, ">")
  .replace(/<[^>]*>/g, " ").replace(/Continue reading\s*\.{0,3}/gi, " ")
  .replace(/&amp;/gi, "&").replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'")
  .replace(/\s+/g, " ").trim();

type StoryCard={publishedAt?:string;slug:string;category:string;title:string;summary:string;time:string;read:string;art:string;image:string;href?:string};
const initialStories:StoryCard[]=[];

const sports = [
  {
    name: "Football",
    detail: "Fixtures, tables and analysis",
    image: "",
    count: "Live coverage desk",
  },
  {
    name: "Volleyball",
    detail: "Regional league and schools",
    image: "",
    count: "Live coverage desk",
  },
  {
    name: "Basketball",
    detail: "Community courts and Uganda leagues",
    image: "",
    count: "Live coverage desk",
  },
  {
    name: "Athletics",
    detail: "Track, road and field",
    image: "",
    count: "Live coverage desk",
  },
  {
    name: "Rugby",
    detail: "West Nile clubs and Uganda rugby",
    image: "",
    count: "Live coverage desk",
  },
  {
    name: "Netball",
    detail: "Community and elite game",
    image: "",
    count: "Live coverage desk",
  },
  {
    name: "Hockey",
    detail: "Uganda league and schools development",
    image: "",
    count: "Uganda coverage desk",
  },
  {
    name: "Tennis",
    detail: "Junior pathways and community courts",
    image: "",
    count: "Uganda coverage desk",
  },
  {
    name: "Boxing",
    detail: "Local fighters and results",
    image: "",
    count: "Live coverage desk",
  },
  {
    name: "Motorsport",
    detail: "Ugandan rally and northern crews",
    image: "",
    count: "Live coverage desk",
  },
];

function Mark() {
  return (
    <Image
      priority
      unoptimized
      className="official-logo"
      src="/images/official-logo-source.png"
      alt="West Nile Sports"
      width={225}
      height={148}
    />
  );
}

export default function Home() {
  const [menu, setMenu] = useState(false);
  const [openNav, setOpenNav] = useState("");
  const [hideScores, setHideScores] = useState(false);
  const [activeSport, setActiveSport] = useState("All");
  const [scoreLimit, setScoreLimit] = useState(16);
  const [matchesLoading, setMatchesLoading] = useState(true);
  const [sportFeed, setSportFeed] = useState<{sport:string;items:FeedItem[];loading:boolean;error:boolean}>({sport:"All",items:[],loading:false,error:false});
  const [sportRetry, setSportRetry] = useState(0);
  const [subscribed, setSubscribed] = useState(false);
  const [subscriptionError,setSubscriptionError]=useState("");
  const [subscriptionSaving,setSubscriptionSaving]=useState(false);
  const [search, setSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [notice, setNotice] = useState("");
  const [matches, setMatches] = useState(initialMatches);
  const [newsroomStories, setStories] = useState(initialStories);
  const [hero, setHero] = useState<HeroContent>({eyebrow:"THE HOME OF WEST NILE SPORT",title:"Where our game belongs.",summary:"Follow the clubs, athletes and communities carrying West Nile from district grounds into Uganda's national competitions.",image:heroPhoto.src,href:"/competitions"});
  const [homeStandings, setHomeStandings] = useState<StandingItem[]>([]);
  const [externalNews, setExternalNews] = useState<FeedItem[]>([]);
  const [wireLoading, setWireLoading] = useState(true);

  const stories = useMemo(() => homepageFeed([...newsroomStories, ...externalNews.map((item):StoryCard => ({
    slug:item.id, href:newsHref(item), category:item.sport, title:item.title, summary:item.excerpt,
    publishedAt:item.publishedAt,
    time:item.publishedAt && !Number.isNaN(Date.parse(item.publishedAt)) ? new Date(item.publishedAt).toLocaleDateString("en-UG") : "Source archive",
    read:`Via ${item.source}`, art:item.sport.toLowerCase(), image:item.image||"",
  }))], [hero.image,"/images/uganda/arua-stadium.webp",...sports.map(s=>sportPhoto(s.name)?.src||"")]), [newsroomStories,externalNews,hero.image]);

  useEffect(() => {
    const nodes = document.querySelectorAll<HTMLElement>("[data-reveal]");
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.12 },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const refresh = () => fetch("/api/articles?limit=6")
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (data?.articles?.length)
          setStories(
            data.articles.map(
              (article: {
                slug: string;
                category: string;
                title: string;
                summary: string;
                publishedAt?: string;
                sport?: string;
                media?: { url: string }[];
              }) => ({
                publishedAt: article.publishedAt,
                slug: article.slug,
                category: article.category,
                title: article.title,
                summary: article.summary,
                time: article.publishedAt
                  ? new Date(article.publishedAt).toLocaleDateString("en-UG", {
                      day: "numeric",
                      month: "short",
                    })
                  : "Recently",
                read: "Published report",
                art: (article.sport || "world").toLowerCase(),
                image: optimizedMediaUrl(editorialImage(article.media?.[0]?.url), 1200),
              }),
            ),
          );
      })
      .catch(() => {});
    refresh();
    const timer=window.setInterval(refresh,60000);
    return()=>window.clearInterval(timer);
  }, []);
  useEffect(()=>{
    fetch("/api/content?kind=HOMEPAGE&slug=home-hero").then(response=>response.ok?response.json():null).then(data=>{
      const entry=data?.entries?.[0];
      if(entry)setHero({eyebrow:entry.eyebrow||"THE HOME OF WEST NILE SPORT",title:entry.title,summary:entry.summary,image:optimizedMediaUrl((entry.image?.url==="/images/uganda/buganda-football.webp"?heroPhoto.src:editorialImage(entry.image?.url))||heroPhoto.src,1800),href:entry.related?.[0]?.href||"/competitions"});
    }).catch(()=>{});
  },[]);

  useEffect(() => {
    const stream = new EventSource("/api/live");
    stream.addEventListener("matches", (event) => {
      try {
        const incoming = JSON.parse((event as MessageEvent).data);
        if (Array.isArray(incoming)) setMatches((current) => {
          const published = current.filter((item) => item.id.startsWith("uganda-"));
          const localDatabase = incoming.filter((item: MatchItem) => /Uganda|FUFA|West Nile|Arua|Koboko|Nebbi|Moyo|Yumbe|Adjumani|Maracha|Pakwach|Terego|District|Schools/i.test(`${item.league} ${item.source}`));
          return [...localDatabase, ...published].filter((item,index,array)=>array.findIndex(other=>other.id===item.id)===index);
        });
      } catch {}
    });
    return () => stream.close();
  }, []);
  useEffect(() => {
    const refresh = () => fetch("/api/local-news").then((response) => response.ok ? response.json() : null).then((data) => { if (data?.items) setExternalNews(data.items.map((item:FeedItem)=>({...item,title:readableFeedText(item.title),excerpt:readableFeedText(item.excerpt)}))); }).catch(() => {}).finally(()=>setWireLoading(false));
    refresh();
    const timer=window.setInterval(refresh,60000);
    return()=>window.clearInterval(timer);
  }, []);
  useEffect(() => {
    const leagueKeys=["uganda-premier-league","big-league","west-nile-regional","west-nile-fourth","arua-fifth","maracha-fifth"];
    const refresh=async()=>{
      const [matchResponses, tableResponse]=await Promise.all([
        Promise.allSettled(leagueKeys.flatMap(league=>["fixtures","results"].map(view=>fetch(`/api/local-football?view=${view}&league=${league}`).then(response=>response.json())))),
        fetch("/api/local-football?view=standings&league=big-league").then(response=>response.json()).catch(()=>null),
      ]);
      const localSourceMatches=matchResponses.flatMap(result=>result.status==="fulfilled"?(result.value.matches||[]):[]).map((item:{id:string;league:string;home:string;away:string;score:string|null;date:string;clock?:string;status:string;sourceUrl:string}):MatchItem=>{
        const scores=item.score?.split(/\s*-\s*/)||[];
        const leagueId:Record<string,string>={"Uganda Premier League":"uganda-premier-league","FUFA Big League":"big-league","West Nile Regional League":"west-nile-regional","West Nile Fourth Division":"west-nile-fourth","Arua City Fifth Division":"arua-fifth","Maracha Fifth Division":"maracha-fifth"};
        return{id:`uganda-${item.id}`,sport:"Football",league:item.league,state:item.status,clock:[item.date,item.clock].filter(Boolean).join(" · ")||"Published competition record",home:item.home,away:item.away,a:item.home.slice(0,2).toUpperCase(),b:item.away.slice(0,2).toUpperCase(),sa:scores[0]||"",sb:scores[1]||"",source:"Uganda Football",href:`/scores?league=${leagueId[item.league]||"big-league"}`};
      });
      setMatches(current=>{const newsroom=current.filter(item=>!item.id.startsWith("uganda-"));return[...newsroom,...localSourceMatches.filter((item,index,array)=>array.findIndex(other=>other.id===item.id)===index)]});
      if(tableResponse?.rows)setHomeStandings(tableResponse.rows.slice(0,5));
      setMatchesLoading(false);
    };
    refresh();
    const timer=window.setInterval(refresh,60000);
    return()=>window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (activeSport === "All" || activeSport === "Football") return;
    const controller = new AbortController();
    fetch(`/api/local-news?sport=${encodeURIComponent(activeSport)}`, {signal:controller.signal})
      .then(response => { if (!response.ok) throw new Error("Feed unavailable"); return response.json(); })
      .then(data => setSportFeed({sport:activeSport,items:data.items || [],loading:false,error:!data.health?.some((source:{status:string})=>source.status==="available")}))
      .catch(() => { if (!controller.signal.aborted) setSportFeed({sport:activeSport,items:[],loading:false,error:true}); });
    return () => controller.abort();
  }, [activeSport, sportRetry]);

  const visible = useMemo(
    () =>
      activeSport === "All"
        ? matches
        : matches.filter((m) => m.sport === activeSport),
    [activeSport, matches],
  );
  const isSportFeed = activeSport !== "All" && activeSport !== "Football";
  const scoreLoading = isSportFeed ? sportFeed.sport !== activeSport || sportFeed.loading : matchesLoading;
  const sportReports = isSportFeed && sportFeed.sport === activeSport ? sportFeed.items : [];
  const cardCount = visible.length + sportReports.length;
  const liveSportCounts = useMemo(() => externalNews.reduce<Record<string, number>>((counts, item) => {
    const sport = item.sport.toLowerCase();
    const key = sport.includes("formula") ? "motorsport" : sport.includes("uganda") ? "football" : sport;
    counts[key] = (counts[key] || 0) + 1;
    return counts;
  }, {}), [externalNews]);
  const searchResults = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    const index = [
      ...stories.map((story) => ({ title: story.title, meta: story.category, href: story.href||`/stories/${story.slug}`, image: story.image })),
      ...sports.map((sport) => ({ title: sport.name, meta: sport.detail, href: `/sports/${sport.name.toLowerCase()}`, image: sport.image })),
      { title: "Uganda club directory", meta: "Clubs, districts, competitions and squads", href: "/clubs", image: "" },
      ...matches.map((match) => ({ title: `${match.home} v ${match.away}`, meta: `${match.league} · ${match.state}`, href: match.href || `/matches/${match.id}`, image: "" })),
    ];
    if (!term) return index.slice(0, 6);
    return index.filter((item) => `${item.title} ${item.meta}`.toLowerCase().includes(term)).slice(0, 8);
  }, [matches, searchQuery, stories]);
  const inform = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2600);
  };

  return (
    <main className="home-page">
      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
      {search && (
        <div className="search-overlay" role="dialog" aria-modal="true" aria-label="Search West Nile Sports">
          <button onClick={() => setSearch(false)} aria-label="Close search">
            <X />
          </button>
          <div className="search-panel">
            <header><span>WEST NILE SPORTS SEARCH</span><h2>Find the game that matters.</h2></header>
            <label>
              <Search />
              <input autoFocus value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search teams, players, competitions and stories" />
            </label>
            <div className="search-results">
              <small>{searchQuery ? `${searchResults.length} matching results` : "Popular coverage"}</small>
              {searchResults.map((result) => <a href={result.href} key={result.href}><span className="search-symbol"><Search size={20}/></span><span><b>{result.title}</b><em>{result.meta}</em></span><ArrowRight /></a>)}
              {!searchResults.length && <p>No coverage matches that search. Try a club, sport, competition or district.</p>}
            </div>
          </div>
        </div>
      )}

      <div className="topline">
        <span>
          <Zap size={12} fill="currentColor" /> WEST NILE
        </span>
        <p>National leagues. Our local game.</p>
        <a href="/competitions?league=west-nile-regional">
          Explore leagues <ArrowRight size={13} />
        </a>
      </div>
      <header className="nav-shell">
        <nav className="nav inner">
          <a className="brand" href="/" aria-label="West Nile Sports home">
            <Mark />
          </a>
          <div className={`navlinks ${menu ? "open" : ""}`}>
            <div className={`nav-item ${openNav === "latest" ? "expanded" : ""}`}>
              <a href="/latest">
                Latest <ChevronDown />
              </a>
              <button className="submenu-toggle" onClick={() => setOpenNav(openNav === "latest" ? "" : "latest")} aria-label="Toggle latest links" aria-expanded={openNav === "latest"}><ChevronDown /></button>
              <div className="mega">
                <b>Latest coverage</b>
                <a href="/latest">Top stories</a>
                <a href="/latest?type=breaking">Breaking news</a>
                <a href="/latest?type=analysis">Analysis</a>
                <a href="/latest?type=opinion">Opinion</a>
                <a href="/latest?type=transfers">Transfer reports</a>
              </div>
            </div>
            <div className={`nav-item local-nav ${openNav === "local" ? "expanded" : ""}`}>
              <a href="/local">
                West Nile <ChevronDown />
              </a>
              <button className="submenu-toggle" onClick={() => setOpenNav(openNav === "local" ? "" : "local")} aria-label="Toggle West Nile links" aria-expanded={openNav === "local"}><ChevronDown /></button>
              <div className="mega">
                <b>Our region</b>
                <a href="/sports/football">Football</a>
                <a href="/sports/volleyball">Volleyball</a>
                <a href="/sports/basketball">Basketball</a>
                <a href="/sports/athletics">Athletics</a>
                <a href="/sports/rugby">Rugby</a>
                <a href="/sports/netball">Netball</a>
                <a href="/sports/hockey">Hockey</a>
                <a href="/sports/tennis">Tennis</a>
                <a href="/grassroots">Schools and grassroots</a>
              </div>
            </div>
            <div className={`nav-item leagues-nav ${openNav === "leagues" ? "expanded" : ""}`}>
              <a href="/competitions">
                Leagues <ChevronDown />
              </a>
              <button className="submenu-toggle" onClick={() => setOpenNav(openNav === "leagues" ? "" : "leagues")} aria-label="Toggle local league links" aria-expanded={openNav === "leagues"}><ChevronDown /></button>
              <div className="mega">
                <b>West Nile pyramid</b>
                <a href="/competitions?league=uganda-premier-league">Uganda Premier League</a>
                <a href="/competitions?league=big-league">FUFA Big League</a>
                <a href="/competitions?league=west-nile-regional">Regional League</a>
                <a href="/competitions?league=west-nile-fourth">Fourth Division</a>
                <a href="/competitions?league=arua-fifth">District Fifth Divisions</a>
                <a href="/clubs">Uganda club directory</a>
                <a href="/competitions">All local competitions</a>
              </div>
            </div>
            <div className={`nav-item ${openNav === "scores" ? "expanded" : ""}`}>
              <a href="/scores">
                Scores <span className="nav-live" /> <ChevronDown />
              </a>
              <button className="submenu-toggle" onClick={() => setOpenNav(openNav === "scores" ? "" : "scores")} aria-label="Toggle score links" aria-expanded={openNav === "scores"}><ChevronDown /></button>
              <div className="mega">
                <b>Match centre</b>
                <a href="/scores?view=live">Live now</a>
                <a href="/scores?view=fixtures">Fixtures</a>
                <a href="/scores?view=results">Results</a>
                <a href="/tables">Tables</a>
              </div>
            </div>
            <div className={`nav-item ${openNav === "fans" ? "expanded" : ""}`}>
              <a href="/fan-zone">
                Fan zone <ChevronDown />
              </a>
              <button className="submenu-toggle" onClick={() => setOpenNav(openNav === "fans" ? "" : "fans")} aria-label="Toggle fan-zone links" aria-expanded={openNav === "fans"}><ChevronDown /></button>
              <div className="mega right">
                <b>Take part</b>
                <a href="/fan-zone/following">Follow your clubs</a>
                <a href="/fan-zone/hot-takes">Hot takes</a>
                <a href="/fan-zone/voice">Fan Voice</a>
                <a href="/fan-zone/badges">Loyalty badges</a>
                <a href="/fan-zone/predictions">Predictions</a>
                <a href="/fan-zone/referee-ratings">Referee ratings</a>
                <a href="/venues">Venue guides</a>
              </div>
            </div>
          </div>
          <div className="nav-actions">
            <div id="preference-slot" />
            <button onClick={() => setSearch(true)} aria-label="Search">
              <Search size={19} />
            </button>
            <button
              onClick={() => inform("You have no new alerts")}
              aria-label="Notifications"
            >
              <Bell size={19} />
              <i />
            </button>
            <a className="login" href="/join">
              Join community
            </a>
            <button
              className="hamb"
              onClick={() => setMenu(!menu)}
              aria-label="Menu"
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </nav>
      </header>

      <section id="home" className="hero inner" data-reveal>
        <Image src={hero.image} alt={hero.image===heroPhoto.src?heroPhoto.alt:hero.title} fill priority sizes="(max-width: 800px) 100vw, 1180px" />
        <div className="hero-shade" />
        <div className="hero-copy">
          <span className="eyebrow"><span /> {hero.eyebrow}</span>
          <h1>{hero.title}</h1>
          <p>{hero.summary}</p>
          <a href={hero.href}>Open local coverage <ArrowRight size={18} /></a>
          <div className="story-info"><span>WEST NILE SPORTS DESK</span><span><Clock3 size={13} /> UPDATED BY THE NEWSROOM</span></div>
          <div className="hero-local-index"><span><b>12+</b> districts and Arua City</span><span><b>5</b> football levels</span><span><b>10</b> local sport desks</span></div>
        </div>
        <PhotoCredit src={hero.image}/>
        <a className="watch" href="#scores"><span><Play size={18} fill="currentColor" /></span>Open match centre</a>
      </section>

      <nav className="home-jump-nav inner" aria-label="Explore this page"><a href="#latest">Latest reports</a><a href="#scores">Match centre</a><a href="#standings">Standings</a><a href="#sports">Sport desks</a><a href="#features">Supporter space</a></nav>

      <section className="ticker inner" aria-label="Regional newswire">
        <span>NEWSWIRE</span>
        <div>
          <a href="/competitions?league=big-league"><b>01</b> FUFA Big League</a><i />
          <a href="/grassroots"><b>02</b> Schools and grassroots coverage</a><i />
          <a href="/latest?type=transfers"><b>03</b> The Uganda transfer desk</a>
        </div>
      </section>

      <section className="latest inner" id="latest" data-reveal>
        <div className="section-title">
          <div>
            <span>LATEST REPORTING</span>
            <h2>From across the region</h2>
          </div>
          <a href="/latest">
            View all reporting <ArrowRight size={16} />
          </a>
        </div>
        {!stories.length&&<p className="reporting-state" role="status">{wireLoading?"Loading the latest reports...":"The newsroom is preparing the next update. Explore fixtures and sport desks below."}</p>}
        <div className="lead-grid">
          {stories[0]&&<a className="lead-story" href={stories[0].href||`/stories/${stories[0].slug}`}>
            <div className={`lead-image ${stories[0].image?"":"editorial-no-photo"}`}>
              {stories[0].image ? <ReportImage src={stories[0].image} sport={stories[0].category} sizes="(max-width: 760px) 100vw, 600px"/> : <><SportSymbol sport={stories[0].category}/><b>THE LATEST<br/>FROM OUR GAME.</b></>}
              <span>{stories[0].category}</span>
            </div>
            <div>
              <p>
                <Clock3 size={13} />
                {stories[0].time} · {stories[0].read}
              </p>
              <h3>{stories[0].title}</h3>
              <small>{stories[0].summary}</small>
              <b>
                Read full report <ArrowRight />
              </b>
            </div>
          </a>}
          <div className="brief-list">
            {stories.slice(1, 4).map((story) => (
              <a
                href={story.href||`/stories/${story.slug}`}
                className="brief"
                key={story.slug}
              >
                {story.image ? <div className={`mini-art art-${story.art}`}><ReportImage src={story.image} sport={story.category} sizes="118px"/></div> : <div className="brief-symbol"><SportSymbol sport={story.category}/></div>}
                <section>
                  <span>{story.category}</span>
                  <h3>{story.title}</h3>
                  <p>
                    {story.time} · {story.read}
                  </p>
                </section>
                <ArrowRight />
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="score-zone" id="scores">
        <div className="score-head inner">
          <div>
            <span className="pulse" /> Match centre{" "}
            <small>Published Uganda records and verified newsroom reports</small>
          </div>
          <button onClick={() => setHideScores(!hideScores)}>
            <Eye size={15} />
            {hideScores ? "Show scores" : "Hide scores"}
          </button>
        </div>
        <div className="score-tools inner">
          <div>
            {["All", "Football", "Volleyball", "Basketball", "Rugby", "Netball", "Hockey", "Tennis", "Athletics"].map(
              (s) => (
                <button
                  aria-pressed={activeSport === s}
                  className={activeSport === s ? "active" : ""}
                  onClick={() => {
                    setActiveSport(s);
                    setScoreLimit(16);
                    if(s !== activeSport && s !== "All" && s !== "Football") setSportFeed({sport:s,items:[],loading:true,error:false});
                  }}
                  key={s}
                >
                  {s}
                </button>
              ),
            )}
          </div>
        </div>
        <div className="score-viewport inner" aria-busy={scoreLoading}>
          {scoreLoading && <div className="match-loader" role="status"><span className="match-loader-orbit" aria-hidden="true"><Radio size={22}/></span><span><b>Loading Uganda {activeSport === "All" ? "sport" : activeSport.toLowerCase()}</b><small>Checking fixtures and published reports...</small></span></div>}
          <div className="score-scroll match-grid">
            {visible.slice(0, scoreLimit).map((s, i) => (
              <a className="score-card" href={s.href||`/matches/${s.id}`} key={s.id}>
                <div className="score-meta">
                  <span>{s.league}</span>
                  <b className={s.state === "LIVE" ? "live" : ""}>
                    {s.state === "LIVE" && <i />}
                    {s.state}
                  </b>
                </div>
                <div className="teams">
                  <div>
                    <i className={`team-logo t${i}`}>{s.a}</i>
                    <span>{s.home}</span>
                    <strong className={hideScores ? "blur" : ""}>
                      {s.sa || " "}
                    </strong>
                  </div>
                  <div>
                    <i className={`team-logo t${i + 1}`}>{s.b}</i>
                    <span>{s.away}</span>
                    <strong className={hideScores ? "blur" : ""}>
                      {s.sb || " "}
                    </strong>
                  </div>
                </div>
                <footer>
                  <Clock3 size={13} />
                  {s.clock}
                  <span>{s.source}</span>
                  <ChevronRight size={14} />
                </footer>
              </a>
            ))}
            {!scoreLoading && sportReports.slice(0, Math.max(0, scoreLimit-visible.length)).map(report => <a className="score-card sport-report" key={report.id} href={newsHref(report)}>
              <div className="score-meta"><span>Uganda ? {activeSport}</span><b>REPORT</b></div>
              <h3>{hideScores ? `${activeSport} report ? reveal scores to read the headline` : readableFeedText(report.title)}</h3>
              <footer><Clock3 size={13}/>{report.publishedAt && !Number.isNaN(Date.parse(report.publishedAt)) ? new Date(report.publishedAt).toLocaleDateString("en-UG",{day:"numeric",month:"short",year:"numeric"}) : "Published report"}<span>{report.source}</span><ArrowRight size={14}/></footer>
            </a>)}
            {!scoreLoading && cardCount === 0 && <div className="score-empty"><Radio/><span><b>{isSportFeed && sportFeed.error ? "Uganda sources are temporarily unavailable" : "No published records available yet"}</b><small>Check back for Uganda fixtures and reports.</small>{isSportFeed && <button onClick={()=>{setSportFeed(current=>({...current,loading:true}));setSportRetry(current=>current+1);}}>Try again</button>}</span></div>}
          </div>
          {!scoreLoading && cardCount > 0 && <div className="match-pagination"><span>Showing {Math.min(scoreLimit,cardCount)} of {cardCount} records</span>{cardCount > scoreLimit && <button onClick={()=>setScoreLimit(current=>current+16)}>Show more <ChevronDown size={16}/></button>}{scoreLimit > 16 && <button onClick={()=>setScoreLimit(16)}>Show fewer</button>}</div>}
        </div>
      </section>

      <section id="standings" className="standings-section" data-reveal>
        <div className="inner standings-grid">
          <div>
            <span className="kicker">COMPETITION CENTRE</span>
            <h2>Regional table</h2>
            <p>
              Follow form, movement and the race for promotion through the
              season.
            </p>
            <a href="/tables">
              View complete table <ArrowRight />
            </a>
          </div>
          <div className="table-card">
            <header>
              <b>FUFA Big League</b>
              <span>Published competition table</span>
            </header>
            <div className="table-head">
              <span>POS</span>
              <span>CLUB</span>
              <span>P</span>
              <span>GD</span>
              <span>PTS</span>
            </div>
            {homeStandings.map((r, i) => (
              <a
                href={`/clubs?q=${encodeURIComponent(r.team)}`}
                className="table-row"
                key={r.team}
              >
                <span className={i < 2 ? "up" : ""}>{r.position}</span>
                <span>
                  <i className={`team-logo t${i}`}>{r.team.slice(0, 2)}</i>
                  {r.team}
                </span>
                <span>{r.played}</span>
                <span>{r.difference}</span>
                <strong>{r.points}</strong>
              </a>
            ))}
            {!homeStandings.length && <a className="table-row" href="/competitions?league=big-league"><span>•</span><span>Checking the published Big League table</span><span /><span /><strong>Open</strong></a>}
          </div>
        </div>
      </section>


      <section className="regional-spotlight inner" aria-labelledby="region-title" data-reveal>
        <figure><Image src="/images/uganda/arua-stadium.webp" alt="Archive street view of the stadium in Arua" fill sizes="(max-width: 760px) 100vw, 560px"/><figcaption><PhotoCredit src="/images/uganda/arua-stadium.webp"/></figcaption></figure>
        <div><span className="kicker">ROOTED IN THE REGION</span><h2 id="region-title">From our grounds.<br/>To the national game.</h2><p>Follow the clubs, school teams and local competitions that give West Nile its sporting identity.</p><nav aria-label="District coverage">{["Arua","Nebbi","Moyo","Yumbe","Koboko","Adjumani"].map(district=><a key={district} href={`/local?q=${district}`}>{district}<ArrowRight size={14}/></a>)}</nav><a className="region-all" href="/local">All West Nile reporting <ArrowRight size={16}/></a></div>
      </section>

      <section className="sports-hub" id="sports" data-reveal>
        <div className="inner">
          <div className="section-title light-title">
            <div>
              <span>EVERY GAME MATTERS</span>
              <h2>Sport across West Nile</h2>
            </div>
            <a href="/sports">
              Explore every sport <ArrowRight />
            </a>
          </div>
          <div className="sport-grid">
            {sports.map((s, index) => {
              const liveCount = liveSportCounts[s.name.toLowerCase()] || 0;
              const photo = sportPhoto(s.name);
              return (
              <a
                href={`/sports/${s.name.toLowerCase()}`}
                className="sport-tile"
                key={s.name}
              >
                <span className="sport-photo">
                  {photo ? <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 479px) 100vw, (max-width: 760px) 50vw, (max-width: 1100px) 33vw, 25vw"/> : <SportSymbol sport={s.name}/>}
                  <b>{String(index + 1).padStart(2,"0")}</b>
                  <i><span /> {liveCount ? "Updating live" : "Coverage desk"}</i>
                </span>
                <div className="sport-copy">
                  {photo && <span className="sport-archive-label">Archive photography</span>}
                  <h3>{s.name}</h3>
                  <p>{s.detail}</p>
                  <footer><small>{liveCount ? `${liveCount} current source updates` : s.count}</small><strong>Explore <ArrowRight /></strong></footer>
                </div>
              </a>
              );
            })}
          </div>
          <a className="sports-photo-credits" href="/image-credits">Photographers, sources and image licences <ArrowRight size={14}/></a>
        </div>
      </section>

      <section className="fan-zone" id="features">
        <div className="inner fan-inner">
          <div className="fan-copy">
            <span className="eyebrow">
              <Sparkles size={14} /> BUILT FOR SUPPORTERS
            </span>
            <h2>
              Follow it.
              <br />
              <em>Discuss it.</em>
            </h2>
            <p>Join the conversation around every match and every team.</p>
            <div className="feature-list">
              <a href="/fan-zone/hot-takes">
                <span>
                  <Flame />
                </span>
                <section>
                  <b>Hot Take Battles</b>
                  <small>Build and save your argument.</small>
                </section>
                <ArrowRight />
              </a>
              <a href="/fan-zone/voice">
                <span>
                  <Headphones />
                </span>
                <section>
                  <b>Fan Voice</b>
                  <small>
                    Record a short reaction after the final whistle.
                  </small>
                </section>
                <ArrowRight />
              </a>
              <a href="/fan-zone/badges">
                <span>
                  <ShieldCheck />
                </span>
                <section>
                  <b>Loyalty Badges</b>
                  <small>
                    Follow your club and build your supporter record.
                  </small>
                </section>
                <ArrowRight />
              </a>
            </div>
            <a href="/fan-zone" className="gold-btn">
              Visit the fan zone <ArrowRight size={17} />
            </a>
          </div>
          <div className="live-panel supporter-panel">
            <header><span><Radio/> YOUR SUPPORTER SPACE</span><b>SIX WAYS TO TAKE PART</b></header>
            <div className="community-panel-intro"><span>THE GAME DOES NOT END AT FULL TIME.</span><h3>Your club.<br/>Your call.<br/><em>Your voice.</em></h3><p>Keep your favourites, matchday predictions and reactions together in your own supporter notebook.</p></div>
            <div className="supporter-live-actions"><a href="/fan-zone/following">Follow your clubs <ArrowRight/></a><a href="/fan-zone/hot-takes">Join the discussion <ArrowRight/></a><a href="/fan-zone/voice">Record your reaction <Mic2/></a><a href="/fan-zone/predictions">Make a prediction <ArrowRight/></a></div>
          </div>
        </div>
      </section>


      <section className="source-strip" data-reveal>
        <div className="inner">
          <span>UGANDA COVERAGE SOURCES</span>
          <p>
            Local competition records are checked against FUFA, Uganda Football
            and official club channels. Rights remain with each publisher.
          </p>
          <div>
            <a href="/competitions">FUFA COMPETITIONS <ArrowRight /></a>
            <a href="/clubs">UGANDA CLUB DIRECTORY <ArrowRight /></a>
            <a href="/scores">VERIFIED MATCH CENTRE <ArrowRight /></a>
            <a href="/latest">UGANDA NEWS DESK <ArrowRight /></a>
          </div>
        </div>
      </section>

      {stories.length>4&&<section className="external-desk inner" data-reveal><header><span>MORE FROM UGANDA</span><h2>Beyond the headlines</h2><p>Continue through the latest reports from across the national game.</p></header><div>{stories.slice(4,10).map(item=><a href={item.href||`/stories/${item.slug}`} key={item.slug}>{item.image&&<div className="wire-photo"><ReportImage src={item.image} sport={item.category} sizes="(max-width:760px) 100vw, 400px"/></div>}<div className="wire-source"><span>{item.category}</span></div><h3>{item.title}</h3>{item.summary&&<p>{item.summary}</p>}<small><time>{item.time}</time><em>Read report <ArrowRight/></em></small></a>)}</div></section>}

      <section className="newsletter inner" id="newsletter" data-reveal>
        <div>
          <span>THE WEST NILE WEEKLY</span>
          <h2>The region's essential sports briefing</h2>
          <p>
            Original reporting, fixtures and the week's strongest stories every
            Friday.
          </p>
        </div>
        <form
          onSubmit={async(e) => {
            e.preventDefault();const form=e.currentTarget;setSubscriptionSaving(true);setSubscriptionError("");
            try{const response=await fetch("/api/newsletter",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({email:new FormData(form).get("email")})});const data=await response.json();if(!response.ok)throw Error(data.error||"Subscription could not be saved.");setSubscribed(true);}catch(error){setSubscriptionError(error instanceof Error?error.message:"Subscription failed. Please retry.");}finally{setSubscriptionSaving(false);}
          }}
        >
          {subscribed ? (
            <div className="success">
              Subscription confirmed. Welcome to the community.
            </div>
          ) : (
            <>
              <input
                required
                type="email"
                name="email"
                placeholder="Email address"
                aria-label="Email address"
              />
              <button disabled={subscriptionSaving}>
                {subscriptionSaving?"Saving...":"Subscribe"} <ArrowRight size={16} />
              </button>
              <small>Your email is stored for the newsletter. Contact the newsroom to unsubscribe.</small>
            </>
          )}
          {subscriptionError&&<p role="alert">{subscriptionError}</p>}
        </form>
      </section>

      <footer className="footer">
        <div className="inner footer-grid">
          <div>
            <a className="footer-wordmark" href="/">WEST NILE<br/><strong>SPORTS</strong></a>
            <p>
              Independent reporting for the leagues, clubs and athletes that
              shape sport across West Nile.
            </p>
            <div className="socials">
              <a
                href="https://x.com/westnilesports"
                target="_blank"
                rel="noreferrer"
              >
                X
              </a>
              <a href="/contact">
                <Mail />
              </a>
              <a href="/venues">
                <MapPin />
              </a>
            </div>
          </div>
          <div>
            <b>SPORTS</b>
            {sports.slice(0, 5).map((s) => (
              <a href={`/sports/${s.name.toLowerCase()}`} key={s.name}>
                {s.name}
              </a>
            ))}
          </div>
          <div>
            <b>WEST NILE SPORTS</b>
            <a href="/about">About us</a>
            <a href="/contact">Contact newsroom</a>
            <a href="/contributors">Become a contributor</a>
            <a href="/editorial-policy">Editorial policy</a>
            <a href="/image-credits">Photography credits</a>
            <a href="/advertise">Advertise</a>
          </div>
          <div>
            <b>GET THE APP</b>
            <p>
              Personalised news, score alerts and supporter features are coming
              soon.
            </p>
            <a className="footer-cta" href="/join">
              Create free account <ArrowRight />
            </a>
            <a className="footer-login" href="/login">
              Already registered? Sign in to your dashboard
            </a>
          </div>
        </div>
        <div className="footer-bottom inner">
          <span>© 2026 West Nile Sports. All rights reserved.</span>
          <span>
            <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a> ·{" "}
            <a href="/cookies">Cookies</a>
          </span>
        </div>
      </footer>
    </main>
  );
}
