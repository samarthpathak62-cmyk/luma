import Link from 'next/link';
import type { ReactNode } from 'react';

import SiteFooter from '@/components/SiteFooter';

export default function LegalPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated?: string;
  children: ReactNode;
}) {
  return (
    <div className='min-h-screen bg-black text-white'>
      <main className='mx-auto max-w-3xl px-4 py-12'>
        <Link
          href='/welcome'
          className='text-sm text-zinc-400 hover:text-white'
        >
          ← Luma Stream
        </Link>
        <h1 className='mt-4 text-3xl font-bold'>{title}</h1>
        {updated ? (
          <p className='mt-1 text-xs text-zinc-500'>Last updated: {updated}</p>
        ) : null}
        <div className='mt-8 space-y-4 text-[15px] leading-relaxed text-zinc-300 [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-white [&_a]:text-sky-400 [&_a:hover]:underline [&_ul]:list-disc [&_ul]:pl-6'>
          {children}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
