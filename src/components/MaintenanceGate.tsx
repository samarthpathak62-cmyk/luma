'use client';

import { useEffect, useState } from 'react';

import { getAuthInfoFromBrowserCookie } from '@/lib/auth';
import { useServerFlags } from '@/hooks/useServerFlags';

/**
 * Shows the maintenance notice. Admins/owner still see the site with a banner.
 * Note: this is a client-side gate (the stream links themselves are not blocked).
 */
export default function MaintenanceGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const flags = useServerFlags();
  const [role, setRole] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    setRole(getAuthInfoFromBrowserCookie()?.role ?? null);
  }, []);

  if (!flags.MaintenanceMode || role === undefined) return <>{children}</>;

  const message =
    flags.MaintenanceMessage ||
    'We are fixing a few things. Check back in a bit.';

  if (role === 'owner' || role === 'admin') {
    return (
      <>
        <div className='bg-amber-500 px-4 py-1.5 text-center text-xs font-medium text-black'>
          Maintenance mode is on. Only admins can see the site right now.
        </div>
        {children}
      </>
    );
  }

  return (
    <div className='flex min-h-screen flex-col items-center justify-center bg-black px-6 text-center text-white'>
      <h1 className='text-2xl font-bold'>Back in a bit</h1>
      <p className='mt-3 max-w-md text-zinc-400'>{message}</p>
    </div>
  );
}
