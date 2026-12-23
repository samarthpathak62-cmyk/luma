/* eslint-disable no-console */
import { NextRequest, NextResponse } from 'next/server';

import { claimMission } from '@/lib/gamification';
import { rewardsGate } from '@/lib/gamification-api';

export async function POST(request: NextRequest) {
  const gate = await rewardsGate(request);
  if ('error' in gate) return gate.error;
  try {
    const body = (await request.json()) as { missionId?: unknown };
    if (typeof body.missionId !== 'string') {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }
    const res = await claimMission(
      gate.username,
      body.missionId,
      gate.settings,
    );
    if (!res.ok) {
      return NextResponse.json({ error: res.error }, { status: 400 });
    }
    return NextResponse.json({ ok: true, points: res.points });
  } catch (e) {
    console.error('rewards claim failed', e);
    return NextResponse.json({ error: 'Could not claim' }, { status: 500 });
  }
}
