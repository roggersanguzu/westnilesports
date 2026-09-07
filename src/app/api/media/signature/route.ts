import { NextRequest, NextResponse } from "next/server";
import { cloudinarySignature } from "@/lib/cloudinary";
import { requireRoles } from "@/lib/permissions";

export async function POST(request: NextRequest) {
  const actor = await requireRoles(["SUPER_ADMIN", "ADMIN", "CONTRIBUTOR"]);
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET)
    return NextResponse.json({ error: "Cloudinary is not configured" }, { status: 503 });
  const { folder = "media" } = await request.json();
  return NextResponse.json(cloudinarySignature(String(folder)));
}
