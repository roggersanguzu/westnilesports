import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { connectMongo } from "@/lib/mongodb";
import { User } from "@/models/User";
import { createSession, sessionCookie } from "@/lib/auth";
const schema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.email(),
  password: z.string().min(10).max(128),
  sports: z.array(z.string()).max(12).default([]),
});
export async function POST(request: Request) {
  try {
    const data = schema.parse(await request.json());
    await connectMongo();
    if (await User.exists({ email: data.email.toLowerCase() }))
      return NextResponse.json(
        { error: "An account already exists for this email" },
        { status: 409 },
      );
    const user = await User.create({
      name: data.name,
      email: data.email.toLowerCase(),
      passwordHash: await bcrypt.hash(data.password, 12),
      role: "FAN",
      preferences: { sports: data.sports },
    });
    const token = await createSession({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });
    const response = NextResponse.json(
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      { status: 201 },
    );
    response.cookies.set(sessionCookie.name, token, sessionCookie.options);
    return response;
  } catch (error) {
    if (error instanceof z.ZodError)
      return NextResponse.json(
        {
          error: "Check your registration details",
          fields: error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    const configurationError =
      error instanceof Error &&
      (/MONGODB_URI|querySrv|ENOTFOUND|authentication failed|bad auth|ECONNREFUSED|timed out/i.test(error.message));
    console.error("Registration failed", error);
    return NextResponse.json(
      {
        error: configurationError
          ? "Account registration is not connected to MongoDB yet. Ask the site administrator to add a valid MongoDB Atlas connection and allow this server's IP address."
          : "We could not create the account. Please try again shortly.",
        code: configurationError ? "DATABASE_UNAVAILABLE" : "REGISTRATION_FAILED",
      },
      { status: 503 },
    );
  }
}
