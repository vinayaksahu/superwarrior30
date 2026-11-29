import { NextRequest, NextResponse } from "next/server";
import { decrypt } from "@/lib/auth/session";
import { SESSION_COOKIE_NAME } from "@/lib/constants";

const PUBLIC_ROUTES = [
  "/",
  "/super-warrior-30",
  "/courses",
  "/about",
  "/faq",
  "/contact",
  "/my-dream",
  "/terms",
  "/privacy",
  "/refund-policy",
  "/premium-group",
  "/sitemap.xml",
  "/robots.txt",
  "/manifest.json",
  "/manifest.webmanifest",
  "/sw.js",
  "/offline.html",
  "/pdf.min.js",
  "/pdf.worker.min.js",
  "/Trade-Warrior.apk",
];

const AUTH_ROUTES = [
  "/login",
  "/adminlogin",
  "/superadminlogin",
  "/register",
  "/forgot-password",
  "/reset-password",
];

function isPublicRoute(pathname: string): boolean {
  if (PUBLIC_ROUTES.includes(pathname)) return true;
  // Allow .well-known (e.g. assetlinks.json)
  if (pathname.startsWith("/.well-known/")) return true;
  // Allow public static assets in /public folder (e.g. .js, .css, images, fonts, json, html, apk, aab)
  if (/\.(?:svg|png|jpg|jpeg|gif|webp|ico|js|css|woff2?|ttf|eot|map|wasm|json|webmanifest|html|txt|xml|apk|aab)$/i.test(pathname)) return true;
  // Allow /courses/[slug] as public
  if (pathname.startsWith("/courses/")) return true;
  // Allow /super-warrior-30 and any subpaths as public
  if (pathname.startsWith("/super-warrior-30")) return true;
  // Allow /my-dream as public
  if (pathname.startsWith("/my-dream")) return true;
  // Allow /checkout and /checkout/[courseId] as public for guest checkout
  if (pathname.startsWith("/checkout")) return true;
  // Allow API routes (webhooks, etc.) to manage their own auth/signatures
  if (pathname.startsWith("/api/")) return true;
  return false;
}

const SHORT_LINKS: Record<string, string> = {
  "/yt": "/super-warrior-30?utm_source=youtube&utm_medium=video&utm_campaign=sw30",
  "/youtube": "/super-warrior-30?utm_source=youtube&utm_medium=video&utm_campaign=sw30",
  "/ig": "/super-warrior-30?utm_source=instagram&utm_medium=bio&utm_campaign=sw30",
  "/instagram": "/super-warrior-30?utm_source=instagram&utm_medium=bio&utm_campaign=sw30",
  "/bio": "/super-warrior-30?utm_source=instagram&utm_medium=bio&utm_campaign=sw30",
  "/story": "/super-warrior-30?utm_source=instagram&utm_medium=story&utm_campaign=sw30_daily",
  "/reel": "/super-warrior-30?utm_source=instagram&utm_medium=reels&utm_campaign=sw30_reels",
  "/reels": "/super-warrior-30?utm_source=instagram&utm_medium=reels&utm_campaign=sw30_reels",
  "/tg": "/super-warrior-30?utm_source=telegram&utm_medium=channel&utm_campaign=sw30",
  "/telegram": "/super-warrior-30?utm_source=telegram&utm_medium=channel&utm_campaign=sw30",
  "/wa": "/super-warrior-30?utm_source=whatsapp&utm_medium=broadcast&utm_campaign=sw30",
  "/whatsapp": "/super-warrior-30?utm_source=whatsapp&utm_medium=broadcast&utm_campaign=sw30",
  "/fb": "/super-warrior-30?utm_source=facebook&utm_medium=post&utm_campaign=sw30",
  "/facebook": "/super-warrior-30?utm_source=facebook&utm_medium=post&utm_campaign=sw30",
  "/ads": "/super-warrior-30?utm_source=facebook&utm_medium=paid_ad&utm_campaign=sw30_meta_ads",
  "/sw30": "/super-warrior-30?utm_source=direct&utm_medium=shortlink&utm_campaign=sw30",
};

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const lowerPath = pathname.toLowerCase();

  // 0. High-speed Short Link Redirects
  const shortTarget = SHORT_LINKS[lowerPath];
  if (shortTarget) {
    const targetUrl = new URL(shortTarget, request.nextUrl);
    request.nextUrl.searchParams.forEach((value, key) => {
      targetUrl.searchParams.set(key, value);
    });
    return NextResponse.redirect(targetUrl, 307);
  }

  if (lowerPath.startsWith("/go/")) {
    const code = lowerPath.replace(/^\/go\//, "");
    const preset = SHORT_LINKS[`/${code}`];
    const target = preset || `/super-warrior-30?utm_source=${encodeURIComponent(code)}&utm_medium=shortlink&utm_campaign=${encodeURIComponent(code)}`;
    const targetUrl = new URL(target, request.nextUrl);
    request.nextUrl.searchParams.forEach((value, key) => {
      targetUrl.searchParams.set(key, value);
    });
    return NextResponse.redirect(targetUrl, 307);
  }

  const isPublic = isPublicRoute(pathname);
  const isAuthRoute = AUTH_ROUTES.includes(pathname);

  // Only decrypt session if the route needs authentication or is /premium-group
  const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = (!isPublic || isAuthRoute || pathname === "/premium-group") && sessionCookie
    ? await decrypt(sessionCookie)
    : null;

  // Authenticated user accessing /premium-group -> direct to community dashboard
  if (session && pathname === "/premium-group") {
    return NextResponse.redirect(new URL("/dashboard/join-community", request.nextUrl));
  }

  // 1. Unauthenticated user trying to access protected route
  if (!session && !isPublic && !isAuthRoute) {
    const loginUrl = new URL("/login", request.nextUrl);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 2. Authenticated user trying to access auth pages (login/register)
  if (session && isAuthRoute) {
    const isAdmin =
      session.role === "ADMIN" || session.role === "SUPER_ADMIN" || session.role === "SUPPORT";
    const destination = isAdmin ? "/admin" : "/dashboard";
    return NextResponse.redirect(new URL(destination, request.nextUrl));
  }

  // 3. Role-based route enforcement
  if (session) {
    const adminRoles = ["ADMIN", "SUPER_ADMIN", "SUPPORT"];
    // Non-admin trying to access admin dashboard routes
    if ((pathname === "/admin" || pathname.startsWith("/admin/")) && !adminRoles.includes(session.role)) {
      return NextResponse.redirect(
        new URL("/dashboard", request.nextUrl)
      );
    }
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", pathname);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico
     * - public assets
     * - api routes (handled separately)
     */
    "/((?!api(?:/|$)|_next/static|_next/image|favicon.ico|sw\\.js|offline\\.html|manifest\\.json|manifest\\.webmanifest|\\.well-known|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|js|css|woff2?|map|wasm|json|webmanifest|html|txt|xml)$).*)",
  ],
};
