import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
export async function GET() {
  const user = await readSession();
  return user
    ? NextResponse.json({ user })
    : NextResponse.json({ user: null }, { status: 401 });
}
