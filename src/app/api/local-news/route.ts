import { NextResponse } from "next/server";
import { getLocalNews } from "@/lib/localNews";

export async function GET(request: Request) {
  const sport = new URL(request.url).searchParams.get("sport") || undefined;
  if (sport && !["Football", "Boxing", "Motorsport", "Rugby", "Netball", "Volleyball", "Basketball", "Hockey", "Tennis", "Athletics"].includes(sport)) return NextResponse.json({error:"Unsupported sport"}, {status:400});
  const payload = await getLocalNews(sport);
  return NextResponse.json(payload, {
    headers: { "Cache-Control":"public, s-maxage=900, stale-while-revalidate=3600" },
  });
}
