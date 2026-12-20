'use client';

import Link from 'next/link';
import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // eslint-disable-next-line no-console
    console.error(error);
  }, [error]);

  return (
    <main className='flex min-h-screen flex-col items-center justify-center bg-black px-6 text-center text-white'>
      <h1 className='text-2xl font-semibold'>Something went wrong</h1>
      <p className='mt-2 max-w-md text-zinc-400'>
        An unexpected error happened. You can try again, or go back home.
      </p>
      <div className='mt-6 flex gap-3'>
        <button
          onClick={reset}
          className='rounded-lg bg-white px-5 py-2.5 font-semibold text-black hover:bg-zinc-200'
        >
          Try again
        </button>
        <Link
          href='/'
          className='rounded-lg border border-white/20 px-5 py-2.5 hover:bg-white/10'
        >
          Go home
        </Link>
      </div>
    </main>
  );
}
