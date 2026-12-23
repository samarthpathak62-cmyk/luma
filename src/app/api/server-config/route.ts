/* eslint-disable no-console */

import { NextRequest, NextResponse } from 'next/server';

import { getFeatures } from '@/lib/admin-features';
import { getConfig } from '@/lib/config';
import { normalizeDiscordInvite } from '@/lib/discord';
import { rewardsSupported } from '@/lib/gamification';
import { getGamificationSettings } from '@/lib/gamification-settings';

export async function GET(request: NextRequest) {
  console.log('server-config called: ', request.url);

  const config = await getConfig();
  const result = {
    SiteName: config.SiteConfig.SiteName,
    StorageType: process.env.NEXT_PUBLIC_STORAGE_TYPE || 'localstorage',
    DiscordInviteUrl:
      normalizeDiscordInvite(config.SiteConfig.DiscordInviteUrl) || '',
    AllowRegister: config.UserConfig.AllowRegister,
    Features: getFeatures(config),
    RewardsEnabled:
      getGamificationSettings(config).Enabled && rewardsSupported(),
  };
  return NextResponse.json(result, {
    headers: { 'Cache-Control': 'no-store' },
  });
}
