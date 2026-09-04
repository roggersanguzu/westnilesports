import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { connectMongo } from "@/lib/mongodb";
import { User } from "@/models/User";
import { createSession, sessionCookie } from "@/lib/auth";
const schema = z.object({ email: z.email(), password: z.string().min(8).max(128) });
export async function POST(request: Request) {
  try {
    const data = schema.parse(await request.json());
    await connectMongo();
    const normalizedEmail = data.email.trim().toLowerCase();
    let user = await User.findOne({ email: normalizedEmail }).select(
      "+passwordHash",
    );
    let passwordMatches = !!user && await bcrypt.compare(data.password, user.passwordHash);
    const configuredEmail = process.env.SUPERADMIN_EMAIL?.trim().toLowerCase();
    const configuredPassword = process.env.SUPERADMIN_PASSWORD;
    if (!passwordMatches && normalizedEmail === configuredEmail && configuredPassword?.length && configuredPassword.length >= 8 && data.password === configuredPassword) {
      const passwordHash = await bcrypt.hash(configuredPassword, 12);
      user = await User.findOneAndUpdate(
        { $or: [{ email: normalizedEmail }, { role: "SUPER_ADMIN" }] },
        { name: process.env.SUPERADMIN_NAME?.trim() || "West Nile Sports Administrator", email: normalizedEmail, phone: process.env.SUPERADMIN_PHONE, passwordHash, role: "SUPER_ADMIN", status: "ACTIVE", mustChangePassword: false },
        { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
      ).select("+passwordHash");
      passwordMatches = true;
    }
    if (!user || !passwordMatches)
      return NextResponse.json(
        { error: "Incorrect email or password" },
        { status: 401 },
      );
    if (user.status === "SUSPENDED")
      return NextResponse.json(
        { error: "This account is suspended" },
        { status: 403 },
      );
    user.lastLoginAt = new Date();
    await user.save();
    const token = await createSession({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });
    const response = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        mustChangePassword: user.mustChangePassword,
      },
    });
    response.cookies.set(sessionCookie.name, token, sessionCookie.options);
    return response;
  } catch (error) {
    if (error instanceof z.ZodError)
      return NextResponse.json(
        { error: "Enter a valid email and password" },
        { status: 400 },
      );
    const configurationError =
      error instanceof Error &&
      (/MONGODB_URI|querySrv|ENOTFOUND|authentication failed|bad auth|ECONNREFUSED|timed out/i.test(error.message));
    console.error("Login failed", error);
    return NextResponse.json(
      {
        error: configurationError
          ? "Sign in is not connected to MongoDB yet. Ask the site administrator to verify the Atlas connection and network access."
          : "Sign in could not be completed. Please try again shortly.",
        code: configurationError ? "DATABASE_UNAVAILABLE" : "LOGIN_FAILED",
      },
      { status: 503 },
    );
  }
}
