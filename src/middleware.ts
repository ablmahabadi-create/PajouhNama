import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { locales, defaultLocale } from "./i18n";

const PUBLIC_LOCALE_PATHS = ["/", "/search", "/opportunity"];

function getLocale(request: NextRequest): string | null {
  const pathname = request.nextUrl.pathname;
  const pathnameIsMissingLocale = locales.some(
    (locale) => !pathname.startsWith(`/${locale}/`) && pathname !== `/${locale}`
  );

  if (pathnameIsMissingLocale) {
    return defaultLocale;
  }

  return null;
}

export function middleware(request: NextRequest) {
  const locale = getLocale(request);

  if (locale) {
    return NextResponse.redirect(
      new URL(`/${locale}${request.nextUrl.pathname}`, request.url)
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Skip all internal paths (_next)
    "/((?!_next).*)",
    // Optional: only run on root (/) URL
    // "/"
  ],
};