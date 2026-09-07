import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { requireRoles } from "@/lib/permissions";
import { connectMongo } from "@/lib/mongodb";
import { User } from "@/models/User";
import { AuditLog } from "@/models/AuditLog";

const createUserSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email(),
  role: z.enum(["ADMIN", "CONTRIBUTOR", "FAN"]),
  temporaryPassword: z.string().min(8).max(128),
});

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

export async function POST(request: Request) {
  const actor = await requireRoles(["SUPER_ADMIN"]);
  if (!actor) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const input = createUserSchema.parse(await request.json());
    await connectMongo();
    const email = input.email.trim().toLowerCase();
    if (await User.exists({ email }))
      return NextResponse.json({ error: "An account already uses this email address." }, { status: 409 });
    const user = await User.create({
      name: input.name,
      email,
      role: input.role,
      status: "ACTIVE",
      mustChangePassword: true,
      passwordHash: await bcrypt.hash(input.temporaryPassword, 12),
    });
    await AuditLog.create({
      actor: actor.sub,
      action: "USER_CREATED",
      targetType: "User",
      targetId: user.id,
      metadata: { role: user.role, email: user.email },
    });
    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        mustChangePassword: user.mustChangePassword,
        createdAt: user.createdAt,
      },
    }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError)
      return NextResponse.json({ error: "Enter a valid name, email, role and temporary password of at least 8 characters." }, { status: 400 });
    throw error;
  }
}
