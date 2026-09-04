import { NextResponse } from "next/server";
import { requireRoles } from "@/lib/permissions";
import { connectMongo } from "@/lib/mongodb";
import { User } from "@/models/User";
export async function GET() {
  if (!(await requireRoles(["SUPER_ADMIN"])))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  await connectMongo();
  const users = await User.find()
    .select("name email role status mustChangePassword createdAt lastLoginAt")
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();
  return NextResponse.json({ users });
}
