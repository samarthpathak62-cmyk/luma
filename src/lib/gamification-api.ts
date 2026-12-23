import { NextRequest, NextResponse } from 'next/server';

import { getAuthInfoFromCookie } from '@/lib/auth';
import { getConfig } from '@/lib/config';
import { rewardsSupported } from '@/lib/gamification';
import { getGamificationSettings } from '@/lib/gamification-settings';

async function settingsIfOn() {
  const settings = getGamificationSettings(await getConfig());
  return settings.Enabled && rewardsSupported() ? settings : null;
}

const off = () =>
  NextResponse.json(
    { enabled: false, error: 'Rewards are switched off' },
    { headers: { 'Cache-Control': 'no-store' } },
  );

/** Signed-in routes: gives the username and settings, or a ready response to return. */
export async function rewardsGate(request: NextRequest) {
  const username = getAuthInfoFromCookie(request)?.username;
  if (!username) {
    return {
      error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    } as const;
  }
  const settings = await settingsIfOn();
  if (!settings) return { error: off() } as const;
  return { username, settings } as const;
}

/** Open routes (the leaderboard): only checks that rewards are on. */
export async function rewardsGuestGate() {
  const settings = await settingsIfOn();
  if (!settings) return { error: off() } as const;
  return { settings } as const;
}
