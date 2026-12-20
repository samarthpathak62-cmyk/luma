/* eslint-disable no-console */
import { NextRequest, NextResponse } from 'next/server';

import { AdminConfig } from '@/lib/admin.types';
import { isAdminContext, requireAdmin } from '@/lib/admin-auth';
import { appendAudit } from '@/lib/admin-features';
import { getStorage } from '@/lib/db';

export async function GET(request: NextRequest) {
  const ctx = await requireAdmin(request);
  if (!isAdminContext(ctx)) return ctx;
  return NextResponse.json(
    { reports: ctx.config.Reports || [] },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}

export async function POST(request: NextRequest) {
  const ctx = await requireAdmin(request);
  if (!isAdminContext(ctx)) return ctx;

  try {
    const { id, action } = (await request.json()) as {
      id?: string;
      action?: string;
    };
    if (
      typeof id !== 'string' ||
      !['resolve', 'reopen', 'delete'].includes(action || '')
    ) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }
    const reports = ctx.config.Reports || [];
    const idx = reports.findIndex((r) => r.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 });
    }
    if (action === 'delete') reports.splice(idx, 1);
    else reports[idx].status = action === 'resolve' ? 'resolved' : 'open';
    ctx.config.Reports = reports;

    appendAudit(ctx.config, ctx.username, `report.${action}`, id);
    const storage = getStorage() as unknown as {
      setAdminConfig?: (c: AdminConfig) => Promise<void>;
    };
    await storage.setAdminConfig?.(ctx.config);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Report update failed:', error);
    return NextResponse.json(
      { error: 'Report update failed' },
      { status: 500 },
    );
  }
}
