import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
const key = () =>
  new TextEncoder().encode(process.env.AUTH_SECRET || process.env.JWT_SECRET);
export type Session = {
  sub: string;
  email: string;
  name: string;
  role: "SUPER_ADMIN" | "ADMIN" | "CONTRIBUTOR" | "FAN";
};
export async function createSession(session: Session) {
  return new SignJWT(session)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(process.env.JWT_EXPIRES_IN || "7d")
    .sign(key());
}
export async function readSession() {
  const token = (await cookies()).get("wns_session")?.value;
  if (!token) return null;
  try {
    return (await jwtVerify(token, key())).payload as unknown as Session;
  } catch {
    return null;
  }
}
export const sessionCookie = {
  name: "wns_session",
  options: {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
  },
};
