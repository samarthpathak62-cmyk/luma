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
    'Luma Stream is under maintenance. Please check back soon.';

  if (role === 'owner' || role === 'admin') {
    return (
      <>
        <div className='bg-amber-500 px-4 py-1.5 text-center text-xs font-medium text-black'>
          Maintenance mode is ON — only admins can see the site.
        </div>
        {children}
      </>
    );
  }

  return (
    <div className='flex min-h-screen flex-col items-center justify-center bg-black px-6 text-center text-white'>
      <h1 className='text-2xl font-bold'>We&apos;ll be right back</h1>
      <p className='mt-3 max-w-md text-zinc-400'>{message}</p>
    </div>
  );
}
