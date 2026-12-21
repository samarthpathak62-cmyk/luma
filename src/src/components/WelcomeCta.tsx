'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import { getAuthInfoFromBrowserCookie } from '@/lib/auth';

/** Guests browse first; an account is only asked for when they press Play. */
export default function WelcomeCta() {
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    setLoggedIn(Boolean(getAuthInfoFromBrowserCookie()));
  }, []);

  return (
    <>
      <Link
        href='/'
        className='rounded-lg bg-white px-6 py-3 font-semibold text-black hover:bg-zinc-200'
      >
        {loggedIn ? 'Open Luma' : 'Start browsing'}
      </Link>
      {loggedIn ? null : (
        <Link
          href='/login'
          className='rounded-lg border border-white/20 px-6 py-3 font-semibold hover:bg-white/10'
        >
          Sign in
        </Link>
      )}
    </>
  );
}
