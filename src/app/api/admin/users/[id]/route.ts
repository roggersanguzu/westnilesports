import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { requireRoles } from "@/lib/permissions";
import { connectMongo } from "@/lib/mongodb";
import { User } from "@/models/User";
import { AuditLog } from "@/models/AuditLog";
const schema = z.object({
  action: z.enum(["SUSPEND", "UNSUSPEND", "RESET_PASSWORD", "CHANGE_ROLE"]),
  temporaryPassword: z.string().min(8).optional(),
  role: z.enum(["ADMIN", "CONTRIBUTOR", "FAN"]).optional(),
});
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const actor = await requireRoles(["SUPER_ADMIN"]);
  if (!actor) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  try {
    const input = schema.parse(await request.json());
    await connectMongo();
    const target = await User.findById(id).select("role");
    if (!target) return NextResponse.json({ error: "User not found" }, { status: 404 });
    if (target.role === "SUPER_ADMIN")
      return NextResponse.json({ error: "Superadmin accounts cannot be changed from account management." }, { status: 400 });
    const update: Record<string, unknown> = {};
    if (input.action === "SUSPEND") update.status = "SUSPENDED";
    if (input.action === "UNSUSPEND") update.status = "ACTIVE";
    if (input.action === "RESET_PASSWORD") {
      if (!input.temporaryPassword)
        return NextResponse.json({ error: "Temporary password is required" }, { status: 400 });
      update.passwordHash = await bcrypt.hash(input.temporaryPassword, 12);
      update.mustChangePassword = true;
    }
    if (input.action === "CHANGE_ROLE") {
      if (!input.role)
        return NextResponse.json({ error: "Role is required" }, { status: 400 });
      update.role = input.role;
    }
    const user = await User.findByIdAndUpdate(id, update, { new: true }).select(
      "name email role status mustChangePassword createdAt lastLoginAt",
    );
    await AuditLog.create({
      actor: actor.sub,
      action: input.action,
      targetType: "User",
      targetId: id,
      metadata: { role: input.role },
    });
    return NextResponse.json({ user });
  } catch (error) {
    if (error instanceof z.ZodError)
      return NextResponse.json({ error: "The account update is not valid." }, { status: 400 });
    throw error;
  }
}
