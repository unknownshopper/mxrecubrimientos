import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "mx_session";

export function middleware(req: NextRequest) {
  const url = req.nextUrl;
  const pathname = url.pathname;

  const looksLikeAsset = pathname.includes(".") && !pathname.startsWith("/api/");
  if (looksLikeAsset) {
    return NextResponse.next();
  }

  if (
    pathname === "/" ||
    pathname.startsWith("/facturacion") ||
    pathname.startsWith("/landing-2") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/api/auth")
  ) {
    return NextResponse.next();
  }

  const session = req.cookies.get(SESSION_COOKIE)?.value ?? "";
  if (session === "1") return NextResponse.next();

  const loginUrl = req.nextUrl.clone();
  loginUrl.pathname = "/login";
  loginUrl.searchParams.set("next", pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
