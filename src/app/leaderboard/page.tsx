/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import BadgeIcon from '@/components/gamification/BadgeIcon';
import PageLayout from '@/components/PageLayout';

interface Row {
  username: string;
  points: number;
  level: number;
  levelName: string;
  levelColor: string;
  badges: {
    id: string;
    name: string;
    icon: string;
    shape: any;
    accent: string;
    tier: number;
  }[];
}

export default function LeaderboardPage() {
  const [range, setRange] = useState<'week' | 'all'>('week');
  const [data, setData] = useState<any>(null);
  const [state, setState] = useState<'loading' | 'ok' | 'off' | 'error'>(
    'loading',
  );

  useEffect(() => {
    setState('loading');
    fetch(`/api/gamification/leaderboard?range=${range}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error();
        if (d.enabled === false) return setState('off');
        setData(d);
        setState('ok');
      })
      .catch(() => setState('error'));
  }, [range]);

  const rows: Row[] = data?.rows || [];

  return (
    <PageLayout activePath='/leaderboard'>
      <div className='mx-auto max-w-2xl px-4 pb-16 pt-6 md:pt-16'>
        <h1 className='text-2xl font-bold text-white'>Leaderboard</h1>
        <p className='mt-1 text-sm text-zinc-400'>
          Ranked by points from rating, saving, watching and showing up. The
          weekly board resets every Monday.
        </p>

        <div className='mt-5 inline-flex rounded-lg bg-zinc-900 p-1 text-sm'>
          {(['week', 'all'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`rounded-md px-4 py-1.5 ${
                range === r ? 'bg-zinc-700 text-white' : 'text-zinc-400'
              }`}
            >
              {r === 'week' ? 'This week' : 'All time'}
            </button>
          ))}
        </div>

        <div className='mt-6'>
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
              Couldn&apos;t load the board. Try again in a bit.
            </p>
          )}
          {state === 'ok' && data && !data.ready && (
            <div className='rounded-xl border border-white/10 bg-zinc-900/60 p-5 text-sm text-zinc-300'>
              The board opens once {data.needed} people make their profile
              public. {data.publicCount} so far. You can switch yours on from{' '}
              <Link href='/profile' className='text-sky-400 hover:underline'>
                your profile
              </Link>
              .
            </div>
          )}
          {state === 'ok' && data?.ready && rows.length === 0 && (
            <p className='text-sm text-zinc-400'>
              Nobody has points here yet. Rate a title or watch something to get
              on the board.
            </p>
          )}
          {state === 'ok' && rows.length > 0 && (
            <ol className='space-y-2'>
              {rows.map((r, i) => (
                <li key={r.username}>
                  <Link
                    href={`/u/${encodeURIComponent(r.username)}`}
                    className='flex items-center gap-3 rounded-xl border border-white/10 bg-zinc-900/60 p-3 hover:bg-zinc-800/70'
                  >
                    <span
                      className={`w-7 text-center text-lg font-bold ${
                        i === 0
                          ? 'text-yellow-300'
                          : i === 1
                            ? 'text-slate-300'
                            : i === 2
                              ? 'text-amber-600'
                              : 'text-zinc-500'
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${r.levelColor} text-sm font-bold text-white`}
                    >
                      {r.level}
                    </span>
                    <div className='min-w-0 flex-1'>
                      <p className='truncate text-sm font-medium text-white'>
                        {r.username}
                      </p>
                      <p className='text-xs text-zinc-500'>{r.levelName}</p>
                    </div>
                    <div className='hidden gap-1 sm:flex'>
                      {r.badges.map((b) => (
                        <BadgeIcon
                          key={b.id}
                          icon={b.icon}
                          shape={b.shape}
                          accent={b.accent}
                          tier={b.tier}
                          size={30}
                          title={b.name}
                        />
                      ))}
                    </div>
                    <span className='w-14 text-right text-sm font-semibold text-white'>
                      {r.points}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </PageLayout>
  );
}
