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
  if (!name || !email || !password || password.length < 12)
    return NextResponse.json(
      {
        error:
          "Configure valid SUPERADMIN_NAME, SUPERADMIN_EMAIL and a password of at least 12 characters",
      },
      { status: 503 },
    );
  await connectMongo();
  const exists = await User.exists({ role: "SUPER_ADMIN" });
  if (exists)
    return NextResponse.json(
      { error: "A Super Admin already exists. Bootstrap is locked." },
      { status: 409 },
    );
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    phone,
    passwordHash,
    role: "SUPER_ADMIN",
    status: "ACTIVE",
    mustChangePassword: true,
  });
  return NextResponse.json(
    { ok: true, id: user.id, email: user.email, mustChangePassword: true },
    { status: 201 },
  );
}
