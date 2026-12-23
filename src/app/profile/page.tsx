'use client';

import { useCallback, useEffect, useState } from 'react';

import {
  type ProfileData,
  BadgeGrid,
  LevelHeader,
} from '@/components/gamification/ProfileView';
import PageLayout from '@/components/PageLayout';

interface Mission {
  id: string;
  period: 'day' | 'week';
  title: string;
  target: number;
  points: number;
  progress: number;
  claimed: boolean;
  claimable: boolean;
}

type Me = ProfileData & { missions: Mission[] };

export default function ProfilePage() {
  const [me, setMe] = useState<Me | null>(null);
  const [state, setState] = useState<'loading' | 'off' | 'error' | 'ok'>(
    'loading',
  );
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState('');

  const load = useCallback(async () => {
    try {
      const r = await fetch('/api/gamification/me', { cache: 'no-store' });
      const d = await r.json();
      if (!r.ok) throw new Error();
      if (d.enabled === false) return setState('off');
      setMe(d.profile);
      setState('ok');
    } catch {
      setState('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const claim = async (id: string) => {
    setBusy(id);
    setNote('');
    try {
      const r = await fetch('/api/gamification/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ missionId: id }),
      });
      const d = await r.json();
      setNote(r.ok ? `+${d.points} points` : d.error || 'Could not claim');
      await load();
    } finally {
      setBusy('');
    }
  };

  const togglePublic = async () => {
    if (!me) return;
    setBusy('public');
    try {
      const r = await fetch('/api/gamification/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublic: !me.isPublic }),
      });
      if (r.ok) setMe({ ...me, isPublic: !me.isPublic });
    } finally {
      setBusy('');
    }
  };

  const share = async () => {
    if (!me) return;
    const url = `${window.location.origin}/u/${encodeURIComponent(me.username)}`;
    try {
      if (navigator.share)
        await navigator.share({ title: 'My Luma profile', url });
      else {
        await navigator.clipboard.writeText(url);
        setNote('Link copied');
      }
    } catch {
      /* cancelled */
    }
  };

  const group = (period: 'day' | 'week') =>
    (me?.missions || []).filter((m) => m.period === period);

  return (
    <PageLayout activePath='/profile'>
      <div className='mx-auto max-w-3xl px-4 pb-16 pt-6 md:pt-16'>
        {state === 'loading' && (
          <p className='text-sm text-zinc-500'>Loading…</p>
        )}
        {state === 'off' && (
          <p className='text-sm text-zinc-400'>
            Rewards are switched off right now.
          </p>
        )}
        {state === 'error' && (
          <p className='text-sm text-zinc-400'>
            Couldn&apos;t load your profile. Try again in a bit.
          </p>
        )}
        {state === 'ok' && me && (
          <div className='space-y-8'>
            <LevelHeader p={me} />

            <div className='flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-zinc-900/60 p-4'>
              <div className='max-w-md'>
                <p className='text-sm font-medium text-white'>
                  Show my profile to others
                </p>
                <p className='text-xs text-zinc-500'>
                  People will see your name, level and badges. Never your watch
                  history, favorites or email. It also puts you on the
                  leaderboard.
                </p>
              </div>
              <div className='flex items-center gap-2'>
                {me.isPublic ? (
                  <button
                    onClick={share}
                    className='rounded-md bg-zinc-800 px-3 py-1.5 text-sm text-zinc-200 hover:bg-zinc-700'
                  >
                    Share
                  </button>
                ) : null}
                <button
                  onClick={togglePublic}
                  disabled={busy === 'public'}
                  className={`rounded-md px-3 py-1.5 text-sm font-medium disabled:opacity-50 ${
                    me.isPublic
                      ? 'bg-green-600 text-white hover:bg-green-700'
                      : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
                  }`}
                >
                  {me.isPublic ? 'Public' : 'Private'}
                </button>
              </div>
            </div>

            {note ? <p className='text-sm text-emerald-400'>{note}</p> : null}

            {(['day', 'week'] as const).map((period) => {
              const list = group(period);
              if (list.length === 0) return null;
              return (
                <section key={period}>
                  <h2 className='mb-3 text-lg font-semibold text-white'>
                    {period === 'day'
                      ? "Today's missions"
                      : "This week's missions"}
                  </h2>
                  <div className='space-y-2'>
                    {list.map((m) => (
                      <div
                        key={m.id}
                        className='rounded-xl border border-white/10 bg-zinc-900/60 p-3'
                      >
                        <div className='flex items-center justify-between gap-3'>
                          <div className='min-w-0'>
                            <p className='text-sm text-white'>{m.title}</p>
                            <p className='text-xs text-zinc-500'>
                              {Math.min(m.progress, m.target)} / {m.target} ·{' '}
                              {m.points} points
                            </p>
                          </div>
                          {m.claimed ? (
                            <span className='text-xs text-emerald-400'>
                              Claimed
                            </span>
                          ) : (
                            <button
                              disabled={!m.claimable || busy === m.id}
                              onClick={() => claim(m.id)}
                              className='rounded-md bg-green-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-green-700 disabled:bg-zinc-800 disabled:text-zinc-500'
                            >
                              Claim
                            </button>
                          )}
                        </div>
                        <div className='mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-800'>
                          <div
                            className='h-full rounded-full bg-emerald-500'
                            style={{
                              width: `${Math.min(100, (m.progress / m.target) * 100)}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}

            <section>
              <h2 className='mb-3 text-lg font-semibold text-white'>Badges</h2>
              <BadgeGrid badges={me.badges} showLocked />
            </section>

            <p className='text-xs text-zinc-500'>
              Points come from rating titles, saving to your list, watching (5
              minutes or more counts) and visiting on different days. Each of
              those has a daily or weekly cap, so spamming won&apos;t get you
              far.
            </p>
          </div>
        )}
      </div>
    </PageLayout>
  );
}
