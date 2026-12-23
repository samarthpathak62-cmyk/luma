/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { Flame } from 'lucide-react';

import BadgeIcon from './BadgeIcon';

export interface ProfileData {
  username: string;
  isPublic: boolean;
  points: { total: number; weekly: number };
  level: {
    level: number;
    name: string;
    color: string;
    nextName: string | null;
    intoLevel: number;
    forNext: number;
    progress: number;
  };
  streak: { current: number; best: number };
  weeklyRank: number | null;
  badges: {
    id: string;
    name: string;
    how: string;
    icon: string;
    shape: any;
    accent: string;
    tier: number;
    tierName: string;
    value: number;
    nextAt: number | null;
  }[];
  counts?: {
    ratings: number;
    favorites: number;
    watched: number;
    activeDays: number;
  };
}

export function LevelHeader({ p }: { p: ProfileData }) {
  return (
    <div className='rounded-2xl border border-white/10 bg-zinc-900/60 p-5'>
      <div className='flex items-center gap-4'>
        <div
          className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${p.level.color} text-2xl font-bold text-white shadow-lg`}
        >
          {p.level.level}
        </div>
        <div className='min-w-0'>
          <h1 className='truncate text-xl font-bold text-white'>
            {p.username}
          </h1>
          <p className='text-sm text-zinc-400'>
            Level {p.level.level} · {p.level.name}
          </p>
        </div>
        <div className='ml-auto text-right'>
          <p className='text-2xl font-bold text-white'>{p.points.total}</p>
          <p className='text-xs text-zinc-500'>points</p>
        </div>
      </div>
      <div className='mt-4'>
        <div className='h-2 overflow-hidden rounded-full bg-zinc-800'>
          <div
            className={`h-full rounded-full bg-gradient-to-r ${p.level.color}`}
            style={{ width: `${Math.round(p.level.progress * 100)}%` }}
          />
        </div>
        <p className='mt-1.5 text-xs text-zinc-500'>
          {p.level.nextName
            ? `${p.level.forNext - p.level.intoLevel} more points to ${p.level.nextName}`
            : 'Top level reached'}
        </p>
      </div>
      <div className='mt-4 flex flex-wrap gap-2 text-xs'>
        <span className='inline-flex items-center gap-1 rounded-full bg-orange-500/15 px-2.5 py-1 text-orange-300'>
          <Flame className='h-3.5 w-3.5' /> {p.streak.current} day streak
        </span>
        <span className='rounded-full bg-zinc-800 px-2.5 py-1 text-zinc-300'>
          {p.points.weekly} this week
        </span>
        {p.weeklyRank ? (
          <span className='rounded-full bg-fuchsia-500/15 px-2.5 py-1 text-fuchsia-300'>
            #{p.weeklyRank} this week
          </span>
        ) : null}
      </div>
    </div>
  );
}

export function BadgeGrid({
  badges,
  showLocked,
}: {
  badges: ProfileData['badges'];
  showLocked: boolean;
}) {
  const list = showLocked ? badges : badges.filter((b) => b.tier > 0);
  if (list.length === 0) {
    return <p className='text-sm text-zinc-500'>No badges yet.</p>;
  }
  return (
    <div className='grid grid-cols-2 gap-3 sm:grid-cols-4'>
      {list.map((b) => (
        <div
          key={b.id}
          className={`flex flex-col items-center rounded-xl border border-white/10 bg-zinc-900/60 p-3 text-center ${
            b.tier === 0 ? 'opacity-60' : ''
          }`}
        >
          <BadgeIcon
            icon={b.icon}
            shape={b.shape}
            accent={b.accent}
            tier={b.tier}
            size={64}
          />
          <p className='mt-2 text-sm font-medium text-white'>{b.name}</p>
          <p className='text-[11px] text-zinc-400'>
            {b.tier > 0 ? b.tierName : 'Locked'}
          </p>
          {showLocked ? (
            <p className='mt-1 text-[11px] leading-snug text-zinc-500'>
              {b.how}
            </p>
          ) : null}
        </div>
      ))}
    </div>
  );
}
