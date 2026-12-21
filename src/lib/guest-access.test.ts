import {
  isGuestApi,
  isGuestPage,
  isSameSiteRequest,
  isWatchPage,
} from './guest-access';

const h = (o: Record<string, string>) => ({
  get: (k: string) => o[k.toLowerCase()] ?? null,
});

describe('guest access', () => {
  it('lets guests browse but not watch or manage', () => {
    [
      '/',
      '/detail',
      '/search',
      '/discover',
      '/curated/hindi',
      '/person/12',
    ].forEach((p) => expect(isGuestPage(p)).toBe(true));
    [
      '/play',
      '/player/direct',
      '/my',
      '/admin',
      '/warning',
      '/detailx',
    ].forEach((p) => expect(isGuestPage(p)).toBe(false));
  });

  it('opens only read-only metadata APIs', () => {
    ['/api/tmdb/hero', '/api/tmdb/detail', '/api/trailers/imdb/media'].forEach(
      (p) => expect(isGuestApi(p)).toBe(true),
    );
    [
      '/api/tmdb/resolve',
      '/api/favorites',
      '/api/playrecords',
      '/api/player/resolve',
      '/api/admin/config',
      '/api/tmdb/heroic',
    ].forEach((p) => expect(isGuestApi(p)).toBe(false));
  });

  it('flags watch pages', () => {
    expect(isWatchPage('/play')).toBe(true);
    expect(isWatchPage('/player/direct')).toBe(true);
    expect(isWatchPage('/playlist')).toBe(false);
  });

  it('checks same-site requests', () => {
    expect(isSameSiteRequest(h({ 'sec-fetch-site': 'same-origin' }))).toBe(
      true,
    );
    expect(isSameSiteRequest(h({ 'sec-fetch-site': 'cross-site' }))).toBe(
      false,
    );
    expect(isSameSiteRequest(h({ 'sec-fetch-site': 'none' }))).toBe(false);
    expect(
      isSameSiteRequest(h({ host: 'a.com', referer: 'https://a.com/x' })),
    ).toBe(true);
    expect(
      isSameSiteRequest(h({ host: 'a.com', origin: 'https://evil.com' })),
    ).toBe(false);
    expect(isSameSiteRequest(h({ host: 'a.com' }))).toBe(false);
  });
});
