/* eslint-disable no-console */
import { NextRequest, NextResponse } from 'next/server';

import { setIsPublic } from '@/lib/gamification';
import { rewardsGate } from '@/lib/gamification-api';

export async function POST(request: NextRequest) {
  const gate = await rewardsGate(request);
  if ('error' in gate) return gate.error;
  try {
    const body = (await request.json()) as { isPublic?: unknown };
    if (typeof body.isPublic !== 'boolean') {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }
    await setIsPublic(gate.username, body.isPublic);
    return NextResponse.json({ ok: true, isPublic: body.isPublic });
  } catch (e) {
    console.error('rewards profile failed', e);
    return NextResponse.json({ error: 'Could not save' }, { status: 500 });
  }
}
