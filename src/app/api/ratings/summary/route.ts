import { NextRequest, NextResponse } from 'next/server';

import { getSummary, parseRatingKey, ratingsSupported } from '@/lib/ratings';

/** Public average + count (no user data). */
export async function GET(request: NextRequest) {
  const key = parseRatingKey(request.nextUrl.searchParams.get('key'));
  if (!key) return NextResponse.json({ error: 'Invalid key' }, { status: 400 });
  if (!ratingsSupported()) {
    return NextResponse.json({ supported: false, average: 0, count: 0 });
  }
  try {
    const s = await getSummary(key);
    return NextResponse.json(
      { supported: true, ...s },
      { headers: { 'Cache-Control': 'public, max-age=30' } },
    );
  } catch {
    return NextResponse.json({ supported: false, average: 0, count: 0 });
  }
}
