import { NextRequest, NextResponse } from "next/server";
import { cloudinarySignature } from "@/lib/cloudinary";

export async function POST(request: NextRequest) {
  const authorization = request.headers.get("authorization");
  if (
    !process.env.ADMIN_BOOTSTRAP_SECRET ||
    authorization !== `Bearer ${process.env.ADMIN_BOOTSTRAP_SECRET}`
  )
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { folder = "media" } = await request.json();
  return NextResponse.json(cloudinarySignature(String(folder)));
}
