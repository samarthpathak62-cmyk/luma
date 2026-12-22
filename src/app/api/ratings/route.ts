/* eslint-disable no-console */
import { NextRequest, NextResponse } from 'next/server';

import { getAuthInfoFromCookie } from '@/lib/auth';
import {
  deleteRating,
  getMine,
  getSummary,
  parseRatingKey,
  parseRatingValue,
  ratingsSupported,
  setRating,
} from '@/lib/ratings';

function who(request: NextRequest): string | null {
  // Middleware already verified the signed cookie for this route.
  return getAuthInfoFromCookie(request)?.username || null;
}

export async function GET(request: NextRequest) {
  const username = who(request);
  const key = parseRatingKey(request.nextUrl.searchParams.get('key'));
  if (!username)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!key) return NextResponse.json({ error: 'Invalid key' }, { status: 400 });
  if (!ratingsSupported()) return NextResponse.json({ mine: null });
  try {
    return NextResponse.json(
      { mine: await getMine(username, key) },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (e) {
    console.error('rating read failed', e);
    return NextResponse.json({ mine: null });
  }
}

export async function POST(request: NextRequest) {
  const username = who(request);
  if (!username)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!ratingsSupported()) {
    return NextResponse.json(
      { error: 'Ratings are not available' },
      { status: 400 },
    );
  }
  try {
    const body = (await request.json()) as { key?: unknown; rating?: unknown };
    const key = parseRatingKey(body.key);
    const rating = parseRatingValue(body.rating);
    if (!key || !rating) {
      return NextResponse.json({ error: 'Invalid rating' }, { status: 400 });
    }
    await setRating(username, key, rating);
    return NextResponse.json({
      ok: true,
      mine: rating,
      ...(await getSummary(key)),
    });
  } catch (e) {
    console.error('rating save failed', e);
    return NextResponse.json(
      { error: 'Could not save rating' },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  const username = who(request);
  const key = parseRatingKey(request.nextUrl.searchParams.get('key'));
  if (!username)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!key) return NextResponse.json({ error: 'Invalid key' }, { status: 400 });
  if (!ratingsSupported()) return NextResponse.json({ ok: true });
  try {
    await deleteRating(username, key);
    return NextResponse.json({
      ok: true,
      mine: null,
      ...(await getSummary(key)),
    });
  } catch (e) {
    console.error('rating delete failed', e);
    return NextResponse.json(
      { error: 'Could not remove rating' },
      { status: 500 },
    );
  }
}
