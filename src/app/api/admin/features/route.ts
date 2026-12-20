/* eslint-disable no-console */
import { NextRequest, NextResponse } from 'next/server';

import { AdminConfig } from '@/lib/admin.types';
import { isAdminContext, requireAdmin } from '@/lib/admin-auth';
import { appendAudit, parseFeaturesInput } from '@/lib/admin-features';
import { getStorage } from '@/lib/db';
import { TMDB_PLAYER_PROVIDERS } from '@/lib/tmdb-player-sources';

export async function POST(request: NextRequest) {
  const ctx = await requireAdmin(request);
  if (!isAdminContext(ctx)) return ctx;

  try {
    const parsed = parseFeaturesInput(
      await request.json(),
      TMDB_PLAYER_PROVIDERS.map((p) => p.id),
    );
    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }
    const before = ctx.config.Features || {};
    ctx.config.Features = parsed.value;

    if (before.MaintenanceMode !== parsed.value.MaintenanceMode) {
      appendAudit(
        ctx.config,
        ctx.username,
        parsed.value.MaintenanceMode ? 'maintenance.on' : 'maintenance.off',
      );
    }
    appendAudit(
      ctx.config,
      ctx.username,
      'features.update',
      `disabled providers: ${parsed.value.DisabledProviders.join(', ') || 'none'}`,
    );

    const storage = getStorage() as unknown as {
      setAdminConfig?: (c: AdminConfig) => Promise<void>;
    };
    await storage.setAdminConfig?.(ctx.config);
    return NextResponse.json({ ok: true, Features: parsed.value });
  } catch (error) {
    console.error('Feature update failed:', error);
    return NextResponse.json(
      { error: 'Feature update failed' },
      { status: 500 },
    );
  }
}
