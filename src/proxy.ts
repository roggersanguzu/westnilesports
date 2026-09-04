import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
export async function proxy(request: NextRequest) {
  const token = request.cookies.get("wns_session")?.value;
  if (!token)
    return NextResponse.redirect(
      new URL(
        `/login?next=${encodeURIComponent(request.nextUrl.pathname)}`,
        request.url,
      ),
    );
  try {
    const secret = new TextEncoder().encode(
      process.env.AUTH_SECRET || process.env.JWT_SECRET,
    );
    const { payload } = await jwtVerify(token, secret);
    if (
      request.nextUrl.pathname.startsWith("/superadmin") &&
      payload.role !== "SUPER_ADMIN"
    )
      return NextResponse.redirect(new URL("/", request.url));
    if (
      request.nextUrl.pathname.startsWith("/admin") &&
      !["SUPER_ADMIN", "ADMIN"].includes(String(payload.role))
    )
      return NextResponse.redirect(new URL("/", request.url));
    if (
      request.nextUrl.pathname.startsWith("/contributor") &&
      !["SUPER_ADMIN", "ADMIN", "CONTRIBUTOR"].includes(String(payload.role))
    )
      return NextResponse.redirect(new URL("/", request.url));
    return NextResponse.next();
  } catch {
    return NextResponse.redirect(new URL("/login", request.url));
  }
}
export const config = {
  matcher: [
    "/account/:path*",
    "/admin/:path*",
    "/superadmin/:path*",
    "/contributor/:path*",
  ],
};
