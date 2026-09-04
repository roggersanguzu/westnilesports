import { NextResponse } from "next/server";
import { connectMongo } from "@/lib/mongodb";

export async function GET() {
  const started = Date.now();
  try {
    const connection = await connectMongo();
    return NextResponse.json({ status: "ready", database: connection.connection.readyState === 1 ? "connected" : "connecting", responseMs: Date.now() - started });
  } catch {
    return NextResponse.json({ status: "degraded", database: "unavailable", responseMs: Date.now() - started }, { status: 503 });
  }
}
