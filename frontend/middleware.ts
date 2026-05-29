import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PROTECTED = [
  "/dashboard",
  "/tasks",
  "/teams",
  "/projects",
  "/settings",
  "/notifications",
  "/analytics",
  "/calendar",
  "/audit-logs",
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("token");

  const isProtected = PROTECTED.some(
    (p) => pathname === p || pathname.startsWith(p + "/")
  );

  if (isProtected && !token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/tasks/:path*",
    "/teams/:path*",
    "/projects/:path*",
    "/settings/:path*",
    "/notifications/:path*",
    "/analytics/:path*",
    "/calendar/:path*",
    "/audit-logs/:path*",
  ],
};
