import { NextRequest, NextResponse } from 'next/server';

import type { AdminConfig } from '@/lib/admin.types';
import { getAuthInfoFromCookie } from '@/lib/auth';
import { getConfig } from '@/lib/config';

export type AdminContext = {
  username: string;
  role: 'owner' | 'admin';
  config: AdminConfig;
};

/** Shared admin gate: returns the context or a ready-made error response. */
export async function requireAdmin(
  request: NextRequest,
  opts: { ownerOnly?: boolean } = {},
): Promise<AdminContext | NextResponse> {
  const storageType = process.env.NEXT_PUBLIC_STORAGE_TYPE || 'localstorage';
  if (storageType === 'localstorage') {
    return NextResponse.json(
      { error: 'Admin settings are not supported with localStorage' },
      { status: 400 },
    );
  }
  const authInfo = getAuthInfoFromCookie(request);
  if (!authInfo?.username) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const config = await getConfig();
  if (authInfo.username === process.env.USERNAME) {
    return { username: authInfo.username, role: 'owner', config };
  }
  if (opts.ownerOnly) {
    return NextResponse.json(
      { error: 'Owner access required' },
      { status: 403 },
    );
  }
  const user = config.UserConfig.Users.find(
    (u) => u.username === authInfo.username,
  );
  if (user && user.role === 'admin' && !user.banned) {
    return { username: authInfo.username, role: 'admin', config };
  }
  return NextResponse.json({ error: 'Admin access required' }, { status: 401 });
}

export function isAdminContext(
  v: AdminContext | NextResponse,
): v is AdminContext {
  return !(v instanceof NextResponse);
}
