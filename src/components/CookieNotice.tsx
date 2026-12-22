'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import { cn } from '@/lib/utils';

const KEY = 'luma_cookie_notice_ok';

export default function CookieNotice({ className }: { className?: string }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      setShow(localStorage.getItem(KEY) !== '1');
    } catch {
      setShow(false);
    }
  }, []);

  if (!show) return null;

  return (
    <div
      role='dialog'
      aria-label='Cookie notice'
      className={cn(
        'fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-xl items-center gap-3 rounded-xl border border-white/10 bg-zinc-900/95 px-4 py-3 text-xs text-zinc-300 shadow-xl backdrop-blur',
        className,
      )}
    >
      <p className='flex-1'>
        We use one cookie to keep you signed in, and your browser's storage for
        favorites and settings.{' '}
        <Link href='/privacy' className='text-sky-400 hover:underline'>
          Learn more
        </Link>
      </p>
      <button
        type='button'
        onClick={() => {
          try {
            localStorage.setItem(KEY, '1');
          } catch {
            /* storage unavailable */
          }
          setShow(false);
        }}
        className='shrink-0 rounded-lg bg-white px-3 py-1.5 font-semibold text-black hover:bg-zinc-200'
      >
        Got it
      </button>
    </div>
  );
}
