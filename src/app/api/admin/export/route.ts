import { NextRequest, NextResponse } from 'next/server';

import { isAdminContext, requireAdmin } from '@/lib/admin-auth';

/** Owner-only JSON backup of the admin configuration (no passwords are stored in it). */
export async function GET(request: NextRequest) {
  const ctx = await requireAdmin(request, { ownerOnly: true });
  if (!isAdminContext(ctx)) return ctx;
  const stamp = new Date().toISOString().slice(0, 10);
  return new NextResponse(JSON.stringify(ctx.config, null, 2), {
    headers: {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="luma-admin-backup-${stamp}.json"`,
      'Cache-Control': 'no-store',
    },
  });
}
