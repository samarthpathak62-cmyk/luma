import { NextResponse } from 'next/server';

import { getProviderHealthTargets } from '@/lib/tmdb-player-sources';

type HealthStatus = 'up' | 'slow' | 'down';
interface HealthEntry {
  status: HealthStatus;
  ms: number | null;
}

const TIMEOUT_MS = 6000;
const SLOW_MS = 3500;
const CACHE_MS = 5 * 60 * 1000;

let cache: { at: number; data: Record<string, HealthEntry> } | null = null;

async function probe(url: string): Promise<HealthEntry> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const started = Date.now();
  try {
    const res = await fetch(url, {
      method: 'GET',
      redirect: 'manual',
      cache: 'no-store',
      signal: controller.signal,
    });
    await res.body?.cancel();
    const ms = Date.now() - started;
    // 4xx (403/405 bot-block) means the host is alive; only 5xx / network errors are "down".
    if (res.status >= 500) return { status: 'down', ms };
    return { status: ms > SLOW_MS ? 'slow' : 'up', ms };
  } catch {
    return { status: 'down', ms: null };
  } finally {
    clearTimeout(timer);
  }
}

export async function GET() {
  if (cache && Date.now() - cache.at < CACHE_MS) {
    return NextResponse.json(
      { results: cache.data, cached: true },
      { headers: { 'Cache-Control': 'private, max-age=60' } },
    );
  }

  // Targets come only from providers.config — never from the request.
  const targets = getProviderHealthTargets();
  const origins = Array.from(new Set(targets.map((t) => t.url)));
  const byOrigin = new Map<string, HealthEntry>();
  await Promise.all(
    origins.map(async (origin) => {
      byOrigin.set(origin, await probe(origin));
    }),
  );

  const results: Record<string, HealthEntry> = {};
  targets.forEach((t) => {
    results[t.id] = byOrigin.get(t.url) || { status: 'down', ms: null };
  });

  cache = { at: Date.now(), data: results };
  return NextResponse.json(
    { results, cached: false },
    { headers: { 'Cache-Control': 'private, max-age=60' } },
  );
}
