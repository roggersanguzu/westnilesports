import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectMongo } from "@/lib/mongodb";
import { User } from "@/models/User";

export async function POST(request: NextRequest) {
  if (
    !process.env.ADMIN_BOOTSTRAP_SECRET ||
    request.headers.get("authorization") !==
      `Bearer ${process.env.ADMIN_BOOTSTRAP_SECRET}`
  )
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const {
    SUPERADMIN_NAME: name,
    SUPERADMIN_EMAIL: email,
    SUPERADMIN_PASSWORD: password,
    SUPERADMIN_PHONE: phone,
  } = process.env;
  if (!name || !email || !password || password.length < 8)
    return NextResponse.json(
      {
        error:
          "Configure valid SUPERADMIN_NAME, SUPERADMIN_EMAIL and a password of at least 8 characters",
      },
      { status: 503 },
    );
  await connectMongo();
  const passwordHash = await bcrypt.hash(password, 12);
  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({ role: "SUPER_ADMIN" });
  const user = existing
    ? await User.findByIdAndUpdate(existing._id, {
        name: name.trim(), email: normalizedEmail, phone, passwordHash,
        role: "SUPER_ADMIN", status: "ACTIVE", mustChangePassword: false,
      }, { new: true, runValidators: true })
    : await User.create({
        name: name.trim(), email: normalizedEmail, phone, passwordHash,
        role: "SUPER_ADMIN", status: "ACTIVE", mustChangePassword: false,
      });
  return NextResponse.json(
    { ok: true, action: existing ? "synchronized" : "created", id: user.id, email: user.email, mustChangePassword: false },
    { status: existing ? 200 : 201 },
  );
}
