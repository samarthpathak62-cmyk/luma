'use client';

import { useEffect, useState } from 'react';
import { FaDiscord } from 'react-icons/fa';

import { normalizeDiscordInvite } from '@/lib/discord';
import { cn } from '@/lib/utils';

let cachedInvite: string | null = null;
let invitePromise: Promise<string> | null = null;

function fetchInvite(): Promise<string> {
  if (cachedInvite !== null) return Promise.resolve(cachedInvite);
  invitePromise ??= fetch('/api/server-config', { cache: 'no-store' })
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      cachedInvite = normalizeDiscordInvite(data?.DiscordInviteUrl) || '';
      return cachedInvite;
    })
    .catch(() => '')
    .finally(() => {
      invitePromise = null;
    });
  return invitePromise;
}

/** Invite link set from Admin panel. Returns '' until loaded / when not configured. */
export function useDiscordInvite(): string {
  const [invite, setInvite] = useState(cachedInvite ?? '');
  useEffect(() => {
    let cancelled = false;
    void fetchInvite().then((url) => {
      if (!cancelled) setInvite(url);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  return invite;
}

interface DiscordJoinButtonProps {
  variant?: 'button' | 'menuItem' | 'link' | 'icon';
  className?: string;
  onClick?: () => void;
}

export default function DiscordJoinButton({
  variant = 'button',
  className,
  onClick,
}: DiscordJoinButtonProps) {
  const invite = useDiscordInvite();
  if (!invite) return null; // admin ne link set nahi kiya to button hide

  const common = {
    href: invite,
    target: '_blank',
    rel: 'noopener noreferrer',
    onClick,
  } as const;

  if (variant === 'menuItem') {
    return (
      <a
        {...common}
        className={cn(
          'ui-glass-row flex w-full items-center gap-2 px-2.5 py-2 text-left text-[13px] text-zinc-200 hover:text-white',
          className,
        )}
      >
        <FaDiscord className='h-3.5 w-3.5 text-[#5865F2]' />
        <span className='font-medium'>Join Discord</span>
      </a>
    );
  }

  if (variant === 'icon') {
    return (
      <a
        {...common}
        aria-label='Join Discord'
        title='Join Discord'
        className={cn(
          'flex h-10 w-10 items-center justify-center rounded-full bg-[#5865F2] text-white shadow-lg shadow-black/30 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#4752c4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70',
          className,
        )}
      >
        <FaDiscord className='h-5 w-5' />
      </a>
    );
  }

  if (variant === 'link') {
    return (
      <a
        {...common}
        className={cn(
          'inline-flex items-center justify-center gap-2 text-sm text-zinc-400 transition-colors hover:text-white',
          className,
        )}
      >
        <FaDiscord className='h-4 w-4 text-[#5865F2]' />
        Join our Discord
      </a>
    );
  }

  return (
    <a
      {...common}
      aria-label='Join Discord'
      className={cn(
        'flex h-9 items-center justify-center gap-2 rounded-[var(--ui-radius-row)] bg-[#5865F2] px-3 text-[15px] font-semibold text-white shadow-[0_10px_30px_rgba(88,101,242,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#4752c4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70',
        className,
      )}
    >
      <FaDiscord className='h-[18px] w-[18px] shrink-0' />
      Join Discord
    </a>
  );
}
