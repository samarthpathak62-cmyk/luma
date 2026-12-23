/* eslint-disable no-console */
import { NextRequest, NextResponse } from 'next/server';

import { recordDay } from '@/lib/gamification';
import { rewardsGate } from '@/lib/gamification-api';

/** Marks today as a day the person visited. Safe to call many times, it only counts once a day. */
export async function POST(request: NextRequest) {
  const gate = await rewardsGate(request);
  if ('error' in gate) return gate.error;
  try {
    await recordDay(gate.username);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('rewards ping failed', e);
    return NextResponse.json({ ok: false });
  }
}
