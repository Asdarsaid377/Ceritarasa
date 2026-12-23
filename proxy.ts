import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

// Lapisan kenyamanan saja: hanya memeriksa ADANYA cookie sesi, bukan keabsahan atau role.
// Pengaman sebenarnya adalah requireAdmin() di setiap halaman & Server Action dashboard.
export function proxy(request: NextRequest): NextResponse {
  if (request.nextUrl.pathname === "/dashboard/login") {
    return NextResponse.next();
  }

  if (!getSessionCookie(request)) {
    return NextResponse.redirect(new URL("/dashboard/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard", "/dashboard/:path*"],
};
