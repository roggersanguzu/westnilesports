import { NextRequest, NextResponse } from "next/server";
import { monitoredSources } from "@/lib/sources";
import { connectMongo } from "@/lib/mongodb";
import { SourceSnapshot } from "@/models/SourceSnapshot";

export const maxDuration = 30;
export async function GET(request: NextRequest) {
  if (
    !process.env.CRON_SECRET ||
    request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`
  )
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await connectMongo();
  const results = await Promise.all(
    monitoredSources.map(async (source) => {
      const started = Date.now();
      try {
        const response = await fetch(source.url, {
          method: "HEAD",
          redirect: "follow",
          signal: AbortSignal.timeout(8000),
          headers: {
            "user-agent":
              "WestNileSports-Monitor/1.0 (+https://westnilesports.com/about)",
          },
        });
        const status = response.ok
          ? "AVAILABLE"
          : response.status < 500
            ? "DEGRADED"
            : "UNAVAILABLE";
        await SourceSnapshot.create({
          sourceId: source.id,
          name: source.name,
          url: source.url,
          status,
          httpStatus: response.status,
          responseMs: Date.now() - started,
          checkedAt: new Date(),
        });
        return { id: source.id, status, httpStatus: response.status };
      } catch (error) {
        await SourceSnapshot.create({
          sourceId: source.id,
          name: source.name,
          url: source.url,
          status: "UNAVAILABLE",
          responseMs: Date.now() - started,
          checkedAt: new Date(),
          error: error instanceof Error ? error.message : "Check failed",
        });
        return { id: source.id, status: "UNAVAILABLE" };
      }
    }),
  );
  return NextResponse.json({ checkedAt: new Date().toISOString(), results });
}
