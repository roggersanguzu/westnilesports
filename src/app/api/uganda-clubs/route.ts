import { storedSource } from "@/lib/sourceData";
import { NextRequest, NextResponse } from "next/server";

const BASE_URL = "https://www.ugandafootball.com";

const competitions = [
  {
    id: "uftn0505",
    name: "Uganda Premier League",
    region: "National",
    level: "First division",
  },
  {
    id: "uftn0360",
    name: "FUFA Big League",
    region: "National",
    level: "Second division",
  },
  {
    id: "uftn0389",
    name: "Buganda Regional League",
    region: "Central",
    level: "Regional league",
  },
  {
    id: "uftn0399",
    name: "Eastern Regional League",
    region: "Eastern",
    level: "Regional league",
  },
  {
    id: "uftn0390",
    name: "Western Regional League",
    region: "Western",
    level: "Regional league",
  },
  {
    id: "uftn0396",
    name: "Kitara Regional League",
    region: "Western",
    level: "Regional league",
  },
  {
    id: "uftn0400",
    name: "North Eastern Regional League",
    region: "North Eastern",
    level: "Regional league",
  },
  {
    id: "uftn0397",
    name: "Northern Regional League",
    region: "Northern",
    level: "Regional league",
  },
  {
    id: "uftn0398",
    name: "West Nile Regional League",
    region: "West Nile",
    level: "Regional league",
  },
] as const;

type Club = {
  id: string;
  name: string;
  district: string;
  region: string;
  logoUrl: string;
  competitions: { id: string; name: string; level: string; region: string }[];
  sourceUrl: string;
};

const clean = (value: string) =>
  value
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

async function fetchHtml(url: string) {
  const response = await fetch(url, {
    headers: {
      "User-Agent": "WestNileSports/1.0 (+https://westnilesports.vercel.app)",
    },
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) throw new Error(`Source returned ${response.status}`);
  return response.text();
}

function parseClubs(
  html: string,
  competition: (typeof competitions)[number],
): Club[] {
  return [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)].flatMap(
    (rowMatch) => {
      const row = rowMatch[1];
      const clubMatch = row.match(
        /team\.php\?t=(uftm\d+)[^>]*>([\s\S]*?)<\/a>/i,
      );
      if (!clubMatch) return [];
      const districtMatch = row.match(
        /district\.php\?d=([^'"&]+)[^>]*>([\s\S]*?)<\/a>/i,
      );
      const logoMatch = row.match(
        /<img[^>]+src=['"]([^'"]*teams\/logos\/[^'"]+)['"]/i,
      );
      const id = clubMatch[1];
      const logoPath = logoMatch?.[1]?.trim().replaceAll(" ", "%20") || "";
      return [
        {
          id,
          name: clean(clubMatch[2]),
          district: clean(
            districtMatch?.[2] ||
              decodeURIComponent(districtMatch?.[1] || "Not published"),
          ),
          region: competition.region,
          logoUrl: logoPath ? new URL(logoPath, `${BASE_URL}/`).toString() : "",
          competitions: [
            {
              id: competition.id,
              name: competition.name,
              level: competition.level,
              region: competition.region,
            },
          ],
          sourceUrl: `${BASE_URL}/team.php?t=${id}`,
        },
      ];
    },
  );
}

async function fetchClubDirectory() {
  const responses = await Promise.allSettled(
    competitions.map(async (competition) => {
      const sourceUrl = `${BASE_URL}/tournament_teams.php?t=${competition.id}`;
      const html = await fetchHtml(sourceUrl);
      return { competition, clubs: parseClubs(html, competition), sourceUrl };
    }),
  );

  const merged = new Map<string, Club>();
  const health: {
    name: string;
    region: string;
    available: boolean;
    teams: number;
    url: string;
  }[] = [];
  responses.forEach((result, index) => {
    const competition = competitions[index];
    const sourceUrl = `${BASE_URL}/tournament_teams.php?t=${competition.id}`;
    if (result.status === "rejected") {
      health.push({
        name: competition.name,
        region: competition.region,
        available: false,
        teams: 0,
        url: sourceUrl,
      });
      return;
    }
    health.push({
      name: competition.name,
      region: competition.region,
      available: true,
      teams: result.value.clubs.length,
      url: sourceUrl,
    });
    result.value.clubs.forEach((club) => {
      const existing = merged.get(club.id);
      if (existing) {
        existing.competitions.push(...club.competitions);
        if (existing.region === "National" && club.region !== "National")
          existing.region = club.region;
        if (
          existing.district === "Not published" &&
          club.district !== "Not published"
        )
          existing.district = club.district;
      } else merged.set(club.id, club);
    });
  });

  return {
    clubs: [...merged.values()].sort((a, b) => a.name.localeCompare(b.name)),
    health,
  };
}

async function getClubDirectory() {
  return storedSource(
    "clubs:directory",
    fetchClubDirectory,
    (value) => value.clubs.length > 0,
  );
}

function parsePlayers(html: string) {
  const firstBody = html.match(/<tbody[^>]*>([\s\S]*?)<\/tbody>/i)?.[1] || html;
  const players = [
    ...firstBody.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi),
  ].flatMap((rowMatch) => {
    const cells = [...rowMatch[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map(
      (cell) => clean(cell[1]),
    );
    const player = rowMatch[1].match(
      /player\.php\?d=(ufp\d+)[^>]*>([\s\S]*?)<\/a>/i,
    );
    if (!player) return [];
    return [
      {
        id: player[1],
        name: clean(player[2]),
        shirtNumber: cells[1] || "",
        position: cells[3] || "Squad member",
        appearances: cells[4] || "",
        sourceUrl: `${BASE_URL}/player.php?d=${player[1]}`,
      },
    ];
  });
  return [
    ...new Map(players.map((player) => [player.id, player])).values(),
  ].slice(0, 40);
}

export async function GET(request: NextRequest) {
  try {
    const directory = await getClubDirectory();
    const clubId = request.nextUrl.searchParams.get("club");
    if (clubId) {
      if (!/^uftm\d+$/.test(clubId))
        return NextResponse.json(
          { error: "Invalid club identifier" },
          { status: 400 },
        );
      const club = directory.clubs.find((item) => item.id === clubId);
      if (!club)
        return NextResponse.json(
          { error: "Club is not in the current verified directory" },
          { status: 404 },
        );
      let players: ReturnType<typeof parsePlayers> = [];
      try {
        players = parsePlayers(
          await fetchHtml(`${BASE_URL}/team_players.php?t=${clubId}`),
        );
      } catch {}
      return NextResponse.json({
        club,
        players,
        links: {
          fixtures: `${BASE_URL}/team_fixtures.php?t=${clubId}`,
          results: `${BASE_URL}/team_scores.php?t=${clubId}`,
          transfers: `${BASE_URL}/team_transfers.php?t=${clubId}`,
          players: `${BASE_URL}/team_players.php?t=${clubId}`,
        },
        attribution:
          "Team membership and registered player records are attributed to Uganda Football. West Nile Sports does not infer missing club data.",
        updatedAt: new Date().toISOString(),
      });
    }

    const region = request.nextUrl.searchParams.get("region")?.toLowerCase();
    const query = request.nextUrl.searchParams.get("q")?.toLowerCase().trim();
    const filtered = directory.clubs.filter((club) => {
      const inRegion =
        !region || region === "all" || club.region.toLowerCase() === region;
      const matchesQuery =
        !query ||
        `${club.name} ${club.district} ${club.competitions.map((item) => item.name).join(" ")}`
          .toLowerCase()
          .includes(query);
      return inRegion && matchesQuery;
    });
    return NextResponse.json({
      clubs: filtered,
      count: filtered.length,
      total: directory.clubs.length,
      regions: [...new Set(directory.clubs.map((club) => club.region))],
      health: directory.health,
      source: {
        name: "Uganda Football",
        url: `${BASE_URL}/directory.php?c=FUFA&f=League`,
      },
      verification: [
        { name: "FUFA", url: "https://fufa.co.ug/" },
        { name: "KCCA FC", url: "https://www.kccafc.co.ug/fixtures/results" },
        {
          name: "Flashscore Uganda",
          url: "https://www.flashscore.com/football/uganda/premier-league/",
        },
      ],
      updatedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      {
        error: "The Uganda club directory is temporarily unavailable",
        clubs: [],
        count: 0,
      },
      { status: 503 },
    );
  }
}
