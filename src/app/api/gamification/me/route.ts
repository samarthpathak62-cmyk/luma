/* eslint-disable no-console */
import { NextRequest, NextResponse } from 'next/server';

import { buildProfile } from '@/lib/gamification';
import { rewardsGate } from '@/lib/gamification-api';

export async function GET(request: NextRequest) {
  const gate = await rewardsGate(request);
  if ('error' in gate) return gate.error;
  try {
    const profile = await buildProfile(gate.username, gate.settings, {
      self: true,
    });
    return NextResponse.json(
      { enabled: true, profile },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (e) {
    console.error('rewards me failed', e);
    return NextResponse.json({ error: 'Could not load' }, { status: 500 });
  }
}
