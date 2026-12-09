import { NextResponse, type NextRequest } from "next/server";

const ACCESS_COOKIE = "access_token";
const REFRESH_COOKIE = "refresh_token";

function isProtectedPath(path: string) {
  return (
    path.startsWith("/dashboard") ||
    path.startsWith("/admin") ||
    path.startsWith("/complete-profile")
  );
}

function backendOrigin(): string {
  return process.env.API_BACKEND_ORIGIN ?? "http://127.0.0.1:8000";
}

async function tryRefresh(request: NextRequest): Promise<NextResponse | null> {
  const refresh = request.cookies.get(REFRESH_COOKIE)?.value;
  if (!refresh) return null;

  try {
    const res = await fetch(`${backendOrigin()}/api/v1/auth/refresh`, {
      method: "POST",
      headers: {
        Cookie: `${REFRESH_COOKIE}=${refresh}`,
      },
    });
    if (!res.ok) return null;

    const next = NextResponse.next({ request });
    const setCookies = res.headers.getSetCookie?.() ?? [];
    for (const raw of setCookies) {
      // Forward Set-Cookie from API onto the browser response.
      next.headers.append("Set-Cookie", raw);
    }
    // Also update request cookies for downstream if access was set
    const accessMatch = setCookies
      .map((c) => /^access_token=([^;]+)/.exec(c))
      .find(Boolean);
    if (accessMatch?.[1]) {
      request.cookies.set(ACCESS_COOKIE, decodeURIComponent(accessMatch[1]));
    }
    return next;
  } catch {
    return null;
  }
}

export async function updateSession(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const protectedPath = isProtectedPath(path);
  const hasAccess = Boolean(request.cookies.get(ACCESS_COOKIE)?.value);
  const hasRefresh = Boolean(request.cookies.get(REFRESH_COOKIE)?.value);

  if (!protectedPath) {
    return NextResponse.next({ request });
  }

  if (hasAccess) {
    return NextResponse.next({ request });
  }

  if (hasRefresh) {
    const refreshed = await tryRefresh(request);
    if (refreshed) return refreshed;
  }

  const redirectUrl = request.nextUrl.clone();
  redirectUrl.pathname = "/login";
  redirectUrl.searchParams.set("next", path);
  return NextResponse.redirect(redirectUrl);
}
