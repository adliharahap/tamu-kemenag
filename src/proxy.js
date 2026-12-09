import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySession } from "../utils/sessionCookie";

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const rawToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySession(rawToken);

  if (pathname === "/login") {
    if (session?.status === "verified") {
      return NextResponse.redirect(new URL("/", request.url));
    }
    if (session && session.status !== "verified") {
      return NextResponse.redirect(new URL("/not-verified", request.url));
    }
    return NextResponse.next();
  }

  if (pathname === "/not-verified") {
    if (!session) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    if (session.status === "verified") {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    return NextResponse.next();
  }

  // Protected routes (/, /admin, /admin/*, etc.)
  if (!session) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (session.status !== "verified") {
    return NextResponse.redirect(new URL("/not-verified", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico|ttf|woff|woff2)$).*)",
  ],
};

