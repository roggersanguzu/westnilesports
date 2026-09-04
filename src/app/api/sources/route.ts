import { NextResponse } from "next/server";
import { monitoredSources } from "@/lib/sources";
import { connectMongo } from "@/lib/mongodb";
import { SourceSnapshot } from "@/models/SourceSnapshot";

export const dynamic = "force-dynamic";
export async function GET() {
  try {
    await connectMongo();
    const snapshots = await Promise.all(
      monitoredSources.map((source) =>
        SourceSnapshot.findOne({ sourceId: source.id })
          .sort({ checkedAt: -1 })
          .lean(),
      ),
    );
    return NextResponse.json({
      sources: monitoredSources.map((source, index) => ({
        ...source,
        lastCheck: snapshots[index] || null,
      })),
      notice: "Availability monitoring does not grant republication rights.",
    });
  } catch {
    return NextResponse.json({
      sources: monitoredSources.map((source) => ({
        ...source,
        lastCheck: null,
      })),
      notice: "Database is not configured. Source registry is available.",
    });
  }
}
