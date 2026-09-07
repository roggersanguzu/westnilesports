import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { readSession } from "@/lib/auth";
import { connectMongo } from "@/lib/mongodb";
import { User } from "@/models/User";
import { AuditLog } from "@/models/AuditLog";

const schema = z.object({
  currentPassword: z.string().min(8).max(128),
  newPassword: z.string().min(8).max(128),
}).refine((input) => input.currentPassword !== input.newPassword, {
  message: "Choose a different password.",
  path: ["newPassword"],
});

export async function POST(request: Request) {
  const session = await readSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const input = schema.parse(await request.json());
    await connectMongo();
    const user = await User.findById(session.sub).select("+passwordHash");
    if (!user || !(await bcrypt.compare(input.currentPassword, user.passwordHash)))
      return NextResponse.json({ error: "The current password is incorrect." }, { status: 400 });
    user.passwordHash = await bcrypt.hash(input.newPassword, 12);
    user.mustChangePassword = false;
    await user.save();
    await AuditLog.create({ actor: session.sub, action: "PASSWORD_CHANGED", targetType: "User", targetId: session.sub });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof z.ZodError)
      return NextResponse.json({ error: error.issues[0]?.message || "Use a password of at least 8 characters." }, { status: 400 });
    throw error;
  }
}
