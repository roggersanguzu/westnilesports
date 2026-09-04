import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { connectMongo } from "@/lib/mongodb";
import { User } from "@/models/User";
import { createSession, sessionCookie } from "@/lib/auth";
const schema = z.object({ email: z.email(), password: z.string().min(1) });
export async function POST(request: Request) {
  try {
    const data = schema.parse(await request.json());
    await connectMongo();
    const user = await User.findOne({ email: data.email.toLowerCase() }).select(
      "+passwordHash",
    );
    if (!user || !(await bcrypt.compare(data.password, user.passwordHash)))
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
