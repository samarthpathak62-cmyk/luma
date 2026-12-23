/**
 * Guest (not signed in) access rules. Visitors may browse; watching, favorites,
 * history and admin still need an account. Pure functions so middleware and tests share them.
 */

const GUEST_PAGE_PREFIXES = [
  '/detail',
  '/search',
  '/discover',
  '/curated',
  '/person',
  '/leaderboard',
];

/** Read-only metadata endpoints the browse pages need. */
const GUEST_API_PREFIXES = [
  '/api/tmdb/hero',
  '/api/tmdb/discover',
  '/api/tmdb/search',
  '/api/tmdb/detail',
  '/api/tmdb/person',
  '/api/tmdb/recommendations',
  '/api/ratings/summary',
  '/api/gamification/leaderboard',
  '/api/trailers/',
];

/** Pages that need an account and should say why when a guest is sent to sign in. */
const WATCH_PREFIXES = ['/play', '/player'];

const under = (pathname: string, prefix: string) =>
  pathname === prefix ||
  pathname.startsWith(prefix.endsWith('/') ? prefix : `${prefix}/`);

export function isGuestPage(pathname: string): boolean {
  return (
    pathname === '/' || GUEST_PAGE_PREFIXES.some((p) => under(pathname, p))
  );
}

export function isGuestApi(pathname: string): boolean {
  return GUEST_API_PREFIXES.some((p) =>
    p.endsWith('/') ? pathname.startsWith(p) : under(pathname, p),
  );
}

export function isWatchPage(pathname: string): boolean {
  return WATCH_PREFIXES.some((p) => under(pathname, p));
}

interface HeaderReader {
  get(name: string): string | null;
}

/**
 * Light same-site check so the open metadata endpoints are used by our own pages,
 * not as a free public TMDB proxy. It is a speed bump, not a security boundary.
 */
export function isSameSiteRequest(headers: HeaderReader): boolean {
  const fetchSite = headers.get('sec-fetch-site');
  if (fetchSite) return fetchSite === 'same-origin';

  const host = headers.get('host');
  const source = headers.get('origin') || headers.get('referer');
  if (!host || !source) return false;
  try {
    return new URL(source).host === host;
  } catch {
    return false;
  }
}

/**
 * True when "/" is being opened from outside the site (typed URL, bookmark, shared link,
 * search result, crawler) as a page load. Navigation inside the app (Home button, client-side
 * routing, reloads of a page reached from the site) is not an external entry, so Home keeps working.
 */
export function isExternalEntry(headers: HeaderReader): boolean {
  const dest = headers.get('sec-fetch-dest');
  if (dest && dest !== 'document') return false;
  if (headers.get('rsc') || headers.get('next-router-prefetch')) return false;
  if (headers.get('sec-fetch-site') === 'same-origin') return false;

  const host = headers.get('host');
  const referer = headers.get('referer');
  if (host && referer) {
    try {
      if (new URL(referer).host === host) return false;
    } catch {
      /* bad referer: treat as external */
    }
  }
  return true;
}
