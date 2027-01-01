import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { defaultLocale, localeCodes } from '@/v2/lib/i18n/locales';

// Request handling for the new app, mounted at /v2/<locale>/...
// It replaces what next-intl's middleware did when the app ran on its own.

const LOCALES = new Set<string>(localeCodes);

/** First path segment is a locale code, e.g. /en/schemes (a URL from before the app moved under /v2). */
export function isBareLocalePath(pathname: string): boolean {
  const first = pathname.split('/')[1];
  return !!first && LOCALES.has(first);
}

// Served as-is under /v2: route handlers, metadata files and static assets.
const PASSTHROUGH = /^\/v2\/(auth|brand|icons|manifest\.webmanifest|icon|apple-icon|opengraph-image|twitter-image|sitemap\.xml)(\/|$)/;
const GUARDED = ['dashboard', 'onboarding'];

function preferredLocale(request: NextRequest): string {
  const cookie = request.cookies.get('NEXT_LOCALE')?.value;
  return cookie && LOCALES.has(cookie) ? cookie : defaultLocale;
}

export async function handleV2(request: NextRequest): Promise<NextResponse> {
  const { pathname, search } = request.nextUrl;
  if (PASSTHROUGH.test(pathname)) return NextResponse.next();

  const segments = pathname.split('/'); // ['', 'v2', '<locale>', ...]
  const locale = segments[2];

  // /v2, /v2/, /v2/login -> /v2/<locale>[/login]
  if (!locale || !LOCALES.has(locale)) {
    const rest = segments.slice(2).join('/');
    const url = request.nextUrl.clone();
    url.pathname = `/v2/${preferredLocale(request)}${rest ? `/${rest}` : ''}`;
    url.search = search;
    return NextResponse.redirect(url);
  }

  // next-intl reads the request locale from this header (the middleware used to set it).
  const headers = new Headers(request.headers);
  headers.set('x-next-intl-locale', locale);
  const response = NextResponse.next({ request: { headers } });
  if (request.cookies.get('NEXT_LOCALE')?.value !== locale) {
    response.cookies.set('NEXT_LOCALE', locale, { path: '/', sameSite: 'lax', maxAge: 60 * 60 * 24 * 365 });
  }

  if (!GUARDED.includes(segments[3])) return response;

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_V2_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_V2_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );
  const { data: { session } } = await supabase.auth.getSession();
  if (session) return response;

  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = `/v2/${locale}/login`;
  loginUrl.search = '';
  loginUrl.searchParams.set('next', pathname);
  return NextResponse.redirect(loginUrl);
}
