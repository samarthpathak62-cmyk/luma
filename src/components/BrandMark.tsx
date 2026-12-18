'use client';

import Image from 'next/image';
import Link from 'next/link';

import { cn } from '@/lib/utils';

import { useSite } from '@/components/SiteProvider';

/** Logo wordmark (public/logo.png = "Luma Stream"). Home screen par brand dikhane ke liye. */
export default function BrandMark({ className }: { className?: string }) {
  const { siteName } = useSite();
  return (
    <Link
      href='/'
      aria-label={siteName}
      className={cn('inline-flex items-center', className)}
    >
      <Image
        src='/logo.png'
        alt={siteName}
        width={160}
        height={40}
        priority
        className='h-9 w-auto drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]'
      />
    </Link>
  );
}
