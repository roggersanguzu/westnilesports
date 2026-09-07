import { NextResponse } from "next/server";
import { getLocalNews } from "@/lib/localNews";

export async function GET() {
  const payload = await getLocalNews();
  return NextResponse.json(payload, {
    headers: { "Cache-Control":"public, s-maxage=900, stale-while-revalidate=3600" },
  });
}
