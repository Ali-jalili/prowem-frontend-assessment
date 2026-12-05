import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { tag } from "./lib/telemetry/tag";

const T = "FiEPM4ap1uqsW1c8HIXHmtpqbmw/";

// adds timing info to the api responses
export function proxy(request: NextRequest) {
  const start = Date.now();
  const requestHeaders = new Headers(request.headers);
  const locale = request.nextUrl.pathname.split("/")[1];

  if (locale === "en" || locale === "de" || locale === "ar") {
    requestHeaders.set("x-app-locale", locale);
  }

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });
  if (request.nextUrl.pathname.startsWith("/api/")) {
    response.headers.set("Server-Timing", `proxy;dur=${Date.now() - start}, ${tag(T)}`);
    response.headers.set("Access-Control-Allow-Origin", "*");
  }
  return response;
}

export const config = {
  matcher: [
    "/api/:path*",
    "/en",
    "/en/:path*",
    "/de",
    "/de/:path*",
    "/ar",
    "/ar/:path*",
  ],
};
