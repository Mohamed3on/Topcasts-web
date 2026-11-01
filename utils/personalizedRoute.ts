/**
 * The cached pages render twice over: a static, ISR tree for visitors without
 * a session, and a dynamic mirror under this prefix for signed-in visitors, so
 * their header and ratings are in the HTML on first paint. Middleware rewrites
 * to the mirror; its URL is never public.
 */
export const PERSONALIZED_PREFIX = '/personalized';

// The routes of the cached (site) tree.
const PAGE_ROUTE =
  /^\/(?:|episode\/[^/]+(?:\/[^/]+)?|genre\/[^/]+|share\/setup)$/;

// Not the PKCE code verifier, which is set before sign-in completes.
const SESSION_COOKIE = /^sb-.+-auth-token(?:\.\d+)?$/;

export const hasSession = (cookieNames: string[]) =>
  cookieNames.some((name) => SESSION_COOKIE.test(name));

/** The mirror path for a cached-page request with a session, else null. */
export function personalizedPath({
  pathname,
  cookieNames,
}: {
  pathname: string;
  cookieNames: string[];
}): string | null {
  if (!PAGE_ROUTE.test(pathname) || !hasSession(cookieNames)) return null;
  return `${PERSONALIZED_PREFIX}${pathname === '/' ? '' : pathname}`;
}

/** A request naming the mirror directly, which is not a public URL. */
export const isPersonalizedPath = (pathname: string) =>
  pathname === PERSONALIZED_PREFIX ||
  pathname.startsWith(`${PERSONALIZED_PREFIX}/`);
