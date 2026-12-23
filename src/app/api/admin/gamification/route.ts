/* eslint-disable no-console */
import { NextRequest, NextResponse } from 'next/server';

import { AdminConfig } from '@/lib/admin.types';
import { isAdminContext, requireAdmin } from '@/lib/admin-auth';
import { appendAudit } from '@/lib/admin-features';
import { getStorage } from '@/lib/db';
import { parseGamificationInput } from '@/lib/gamification-settings';

export async function POST(request: NextRequest) {
  const ctx = await requireAdmin(request);
  if (!isAdminContext(ctx)) return ctx;
  try {
    const parsed = parseGamificationInput(await request.json());
    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }
    ctx.config.Gamification = parsed.value;
    appendAudit(
      ctx.config,
      ctx.username,
      'rewards.update',
      `${parsed.value.Enabled ? 'on' : 'off'}, min ${parsed.value.MinBoardUsers}, hidden ${parsed.value.HiddenUsers.length}`,
    );
    const storage = getStorage() as unknown as {
      setAdminConfig?: (c: AdminConfig) => Promise<void>;
    };
    await storage.setAdminConfig?.(ctx.config);
    return NextResponse.json({ ok: true, Gamification: parsed.value });
  } catch (e) {
    console.error('Rewards settings failed:', e);
    return NextResponse.json({ error: 'Save failed' }, { status: 500 });
  }
}
