/* eslint-disable no-console */
import { NextRequest, NextResponse } from 'next/server';

import { addReport, parseReportInput } from '@/lib/admin-features';
import { getConfig } from '@/lib/config';
import { getStorage } from '@/lib/db';

// Best-effort per-isolate throttle (Cloudflare WAF rate limiting is the real protection).
const hits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

function throttled(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return false;
}

export async function POST(request: NextRequest) {
  const storageType = process.env.NEXT_PUBLIC_STORAGE_TYPE || 'localstorage';
  if (storageType === 'localstorage') {
    return NextResponse.json(
      { error: 'Reports are not available on this deployment' },
      { status: 400 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  // Honeypot: real users never fill this hidden field.
  if (
    body &&
    typeof body === 'object' &&
    (body as Record<string, unknown>).website
  ) {
    return NextResponse.json({ ok: true });
  }

  const ip =
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown';
  if (throttled(ip)) {
    return NextResponse.json(
      { error: 'Too many reports. Please try again later.' },
      { status: 429 },
    );
  }

  const parsed = parseReportInput(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const config = await getConfig();
    addReport(config, parsed.value);
    const storage = getStorage() as unknown as {
      setAdminConfig?: (c: typeof config) => Promise<void>;
    };
    await storage.setAdminConfig?.(config);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Failed to save report:', error);
    return NextResponse.json(
      { error: 'Could not save your report' },
      { status: 500 },
    );
  }
}
