'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import {
  type ProfileData,
  BadgeGrid,
  LevelHeader,
} from '@/components/gamification/ProfileView';
import PageLayout from '@/components/PageLayout';

export default function PublicProfilePage() {
  const params = useParams<{ username: string }>();
  const name = decodeURIComponent(String(params?.username || ''));
  const [p, setP] = useState<ProfileData | null>(null);
  const [state, setState] = useState<'loading' | 'ok' | 'missing'>('loading');

  useEffect(() => {
    if (!name) return;
    fetch(`/api/gamification/user?name=${encodeURIComponent(name)}`, {
      cache: 'no-store',
    })
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok || d.enabled === false) throw new Error();
        setP(d.profile);
        setState('ok');
      })
      .catch(() => setState('missing'));
  }, [name]);

  return (
    <PageLayout activePath='/leaderboard'>
      <div className='mx-auto max-w-3xl px-4 pb-16 pt-6 md:pt-16'>
        {state === 'loading' && (
          <p className='text-sm text-zinc-500'>Loading…</p>
        )}
        {state === 'missing' && (
          <p className='text-sm text-zinc-400'>
            This profile isn&apos;t public, or it doesn&apos;t exist.
          </p>
        )}
        {state === 'ok' && p && (
          <div className='space-y-8'>
            <LevelHeader p={p} />
            <section>
              <h2 className='mb-3 text-lg font-semibold text-white'>Badges</h2>
              <BadgeGrid badges={p.badges} showLocked={false} />
            </section>
          </div>
        )}
      </div>
    </PageLayout>
  );
}
