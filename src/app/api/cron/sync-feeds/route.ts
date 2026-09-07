import { NextRequest, NextResponse } from "next/server";
import { connectMongo } from "@/lib/mongodb";
import { IngestedItem } from "@/models/IngestedItem";
import { Match } from "@/models/Match";

export const maxDuration = 45;
export async function GET(request: NextRequest) {
  if (
    !process.env.CRON_SECRET ||
    request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`
  )
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await connectMongo();
  const report: { facebook?: string; sports?: string } = {};
  if (process.env.FACEBOOK_PAGE_ID && process.env.FACEBOOK_PAGE_ACCESS_TOKEN) {
    try {
      const fields =
        "id,message,created_time,permalink_url,full_picture,attachments{media_type,media,url}";
      const response = await fetch(
        `https://graph.facebook.com/v22.0/${process.env.FACEBOOK_PAGE_ID}/posts?fields=${encodeURIComponent(fields)}&limit=25&access_token=${encodeURIComponent(process.env.FACEBOOK_PAGE_ACCESS_TOKEN)}`,
        { cache: "no-store" },
      );
      if (!response.ok) throw new Error(`Facebook returned ${response.status}`);
      const body = await response.json();
      for (const post of body.data || [])
        await IngestedItem.updateOne(
          { externalId: `facebook:${post.id}` },
          {
            $set: {
              sourceId: "facebook",
              type: post.full_picture ? "IMAGE" : "ARTICLE",
              title: String(post.message || "Facebook update").slice(0, 160),
              excerpt: String(post.message || "").slice(0, 500),
              url: post.permalink_url,
              imageUrl: post.full_picture,
              publishedAt: post.created_time,
              payload: { mediaType: post.attachments?.data?.[0]?.media_type },
              reviewStatus: "PENDING",
            },
          },
          { upsert: true },
        );
      report.facebook = `${body.data?.length || 0} posts checked`;
    } catch (error) {
      report.facebook =
        error instanceof Error ? error.message : "Facebook sync failed";
    }
  } else report.facebook = "not configured";
  if (process.env.SPORTS_DATA_API_URL && process.env.SPORTS_DATA_API_KEY) {
    try {
      const response = await fetch(process.env.SPORTS_DATA_API_URL, {
        headers: { Authorization: `Bearer ${process.env.SPORTS_DATA_API_KEY}` },
        cache: "no-store",
      });
      if (!response.ok)
        throw new Error(`Sports provider returned ${response.status}`);
      const body = await response.json();
      const fixtures = Array.isArray(body)
        ? body
        : body.matches || body.fixtures || [];
      const ugandaFixtures = fixtures.filter((item:Record<string,unknown>) => /Uganda|FUFA|West Nile|Arua|Koboko|Nebbi|Moyo|Yumbe|Adjumani|Maracha|Pakwach|Terego|Zombo|KCCA|Onduparaka|Paidha|Kitara|Vipers|Express|URA|BUL|Maroons/i.test(JSON.stringify(item)));
      const normalizeStatus=(value:unknown) => {
        const status=String(value||"SCHEDULED").toUpperCase();
        if(["FINISHED","FT","COMPLETED","PAST"].includes(status))return "FINAL";
        if(["UPCOMING","NOT_STARTED","NS"].includes(status))return "SCHEDULED";
        if(["HALFTIME","HT","PAUSED"].includes(status))return "BREAK";
        return ["SCHEDULED","LIVE","BREAK","FINAL","POSTPONED","CANCELLED"].includes(status)?status:"SCHEDULED";
      };
      for (const item of ugandaFixtures)
        await Match.updateOne(
          { externalId: String(item.id) },
          {
            $set: {
              sport: item.sport || "Football",
              competition:
                item.competition || item.league || "Unknown competition",
              season: item.season,
              homeTeam: item.homeTeam || item.home?.name,
              awayTeam: item.awayTeam || item.away?.name,
              homeScore: item.homeScore ?? item.score?.home,
              awayScore: item.awayScore ?? item.score?.away,
              status: normalizeStatus(item.status),
              clock: item.clock,
              startsAt: new Date(item.startsAt || item.date),
              venue: item.venue,
              source: {
                name:
                  process.env.SPORTS_DATA_PROVIDER || "Sports data provider",
                verified: true,
              },
            },
          },
          { upsert: true },
        );
      report.sports = `${fixtures.length} checked, ${ugandaFixtures.length} Uganda records imported`;
    } catch (error) {
      report.sports =
        error instanceof Error ? error.message : "Sports sync failed";
    }
  } else report.sports = "not configured";
  return NextResponse.json({ checkedAt: new Date().toISOString(), report });
}
