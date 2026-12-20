'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import { getAuthInfoFromBrowserCookie } from '@/lib/auth';

/** Public page stays SEO-friendly (Sign in in HTML); logged-in visitors see "Open Luma". */
export default function WelcomeCta() {
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    setLoggedIn(Boolean(getAuthInfoFromBrowserCookie()));
  }, []);

  return (
    <Link
      href={loggedIn ? '/' : '/login'}
      className='rounded-lg bg-white px-6 py-3 font-semibold text-black hover:bg-zinc-200'
    >
      {loggedIn ? 'Open Luma' : 'Sign in / Sign up'}
    </Link>
  );
}
