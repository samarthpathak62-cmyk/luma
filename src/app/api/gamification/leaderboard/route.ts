/* eslint-disable no-console */
import { NextRequest, NextResponse } from 'next/server';

import { getLeaderboard } from '@/lib/gamification';
import { rewardsGuestGate } from '@/lib/gamification-api';

/** Open to guests. Stays empty until enough people have made their profile public. */
export async function GET(request: NextRequest) {
  const gate = await rewardsGuestGate();
  if ('error' in gate) return gate.error;
  const range =
    request.nextUrl.searchParams.get('range') === 'all' ? 'all' : 'week';
  try {
    const { rows, totalPublic } = await getLeaderboard(range, gate.settings);
    const need = gate.settings.MinBoardUsers;
    const ready = totalPublic >= need;
    return NextResponse.json(
      {
        enabled: true,
        range,
        ready,
        needed: need,
        publicCount: totalPublic,
        rows: ready ? rows : [],
      },
      { headers: { 'Cache-Control': 'public, max-age=60' } },
    );
  } catch (e) {
    console.error('rewards leaderboard failed', e);
    return NextResponse.json({ error: 'Could not load' }, { status: 500 });
  }
}
