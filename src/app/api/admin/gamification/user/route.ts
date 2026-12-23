/* eslint-disable no-console */
import { NextRequest, NextResponse } from 'next/server';

import { buildProfile, getIsPublic } from '@/lib/gamification';
import { rewardsGate } from '@/lib/gamification-api';

/** Someone else's profile. Only works if they chose to make it public. Never returns history or favorites. */
export async function GET(request: NextRequest) {
  const gate = await rewardsGate(request);
  if ('error' in gate) return gate.error;
  const name = (request.nextUrl.searchParams.get('name') || '').trim();
  if (!name || name.length > 64) {
    return NextResponse.json({ error: 'Invalid name' }, { status: 400 });
  }
  const hidden = gate.settings.HiddenUsers.some(
    (x) => x.toLowerCase() === name.toLowerCase(),
  );
  const self = name === gate.username;
  try {
    if (hidden && !self) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }
    if (!self && !(await getIsPublic(name))) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }
    const p = await buildProfile(name, gate.settings, { self: false });
    return NextResponse.json(
      { enabled: true, profile: p },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (e) {
    console.error('rewards user failed', e);
    return NextResponse.json({ error: 'Could not load' }, { status: 500 });
  }
}
