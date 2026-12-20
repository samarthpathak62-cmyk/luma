import { NextRequest, NextResponse } from 'next/server';

import { isAdminContext, requireAdmin } from '@/lib/admin-auth';
import { computeStats } from '@/lib/admin-features';

export async function GET(request: NextRequest) {
  const ctx = await requireAdmin(request);
  if (!isAdminContext(ctx)) return ctx;
  return NextResponse.json(
    {
      stats: computeStats(ctx.config),
      audit: (ctx.config.AuditLog || []).slice(0, 100),
    },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
