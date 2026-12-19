import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const locales = new Set(["fa", "en"]);

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/") {
    return NextResponse.redirect(new URL("/fa", request.url));
  }
  const firstSegment = pathname.split("/").filter(Boolean)[0] || "";
  if (!locales.has(firstSegment)) {
    const url = request.nextUrl.clone();
    url.pathname = `/fa${pathname === "/" ? "" : pathname}`;
    return NextResponse.redirect(url);
  }
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pajouh-locale", firstSegment);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  // Next-managed files, framework assets and public files keep their own URLs.
  matcher: [
    "/((?!_next|assets|styles|mark.svg|favicon.ico|sitemap.xml|robots.txt|manifest.webmanifest|data.js|atlas.css|style.css|workspace.css|icons.js|extra-icons.js|ui-icons.js).*)",
  ],
};
