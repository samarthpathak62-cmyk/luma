/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useCallback, useEffect, useState } from 'react';

import type { AuditEntry, ContentReport } from '@/lib/admin.types';
import { BADGES, MISSIONS } from '@/lib/gamification-core';
import { TMDB_PLAYER_PROVIDERS } from '@/lib/tmdb-player-sources';

const card =
  'rounded-lg border border-gray-200 dark:border-gray-700 p-4 bg-white/60 dark:bg-gray-900/40';
const btn =
  'px-3 py-1.5 rounded-md text-sm font-medium transition-colors disabled:opacity-50';
const primary = `${btn} bg-green-600 hover:bg-green-700 text-white`;
const subtle = `${btn} bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-100`;

interface Stats {
  totalUsers: number;
  admins: number;
  bannedUsers: number;
  registrationOpen: boolean;
  openReports: number;
  totalReports: number;
  maintenanceMode: boolean;
  disabledProviders: number;
}

function fmt(ts: number) {
  return new Date(ts).toLocaleString();
}

export function OverviewPanel({ refreshKey }: { refreshKey: number }) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [err, setErr] = useState('');

  useEffect(() => {
    let off = false;
    fetch('/api/admin/overview')
      .then(async (r) => {
        const d = (await r.json()) as any;
        if (!r.ok) throw new Error(d.error || 'Failed to load');
        if (!off) {
          setStats(d.stats);
          setAudit(d.audit || []);
        }
      })
      .catch((e) => !off && setErr(e.message));
    return () => {
      off = true;
    };
  }, [refreshKey]);

  if (err) return <p className='text-sm text-red-500'>{err}</p>;
  if (!stats) return <p className='text-sm text-gray-500'>Loading…</p>;

  const items: [string, string | number][] = [
    ['Users', stats.totalUsers],
    ['Admins', stats.admins],
    ['Banned', stats.bannedUsers],
    ['Open reports', stats.openReports],
    ['Registration', stats.registrationOpen ? 'Open' : 'Closed'],
    ['Maintenance', stats.maintenanceMode ? 'ON' : 'Off'],
    ['Disabled servers', stats.disabledProviders],
  ];

  return (
    <div className='space-y-6'>
      <div className='grid grid-cols-2 gap-3 sm:grid-cols-4'>
        {items.map(([label, value]) => (
          <div key={label} className={card}>
            <div className='text-xs text-gray-500 dark:text-gray-400'>
              {label}
            </div>
            <div className='mt-1 text-xl font-semibold text-gray-900 dark:text-gray-100'>
              {value}
            </div>
          </div>
        ))}
      </div>
      <div>
        <h4 className='mb-2 text-sm font-medium text-gray-900 dark:text-gray-100'>
          Recent admin activity
        </h4>
        {audit.length === 0 ? (
          <p className='text-sm text-gray-500'>No activity yet.</p>
        ) : (
          <ul className='max-h-72 space-y-1 overflow-y-auto text-sm'>
            {audit.map((a, i) => (
              <li
                key={`${a.ts}-${i}`}
                className='flex flex-wrap gap-x-2 text-gray-700 dark:text-gray-300'
              >
                <span className='text-gray-500'>{fmt(a.ts)}</span>
                <span className='font-medium'>{a.actor}</span>
                <span>{a.action}</span>
                {a.target ? (
                  <span className='text-gray-500'>{a.target}</span>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export function FeaturesPanel({
  initial,
  onSaved,
}: {
  initial?: {
    MaintenanceMode?: boolean;
    MaintenanceMessage?: string;
    DisabledProviders?: string[];
  };
  onSaved: () => void;
}) {
  const [maintenance, setMaintenance] = useState(!!initial?.MaintenanceMode);
  const [message, setMessage] = useState(initial?.MaintenanceMessage || '');
  const [disabled, setDisabled] = useState<string[]>(
    initial?.DisabledProviders || [],
  );
  const [health, setHealth] = useState<Record<string, { status: string }>>({});
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    fetch('/api/player/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.results && setHealth(d.results))
      .catch(() => undefined);
  }, []);

  const toggle = (id: string) =>
    setDisabled((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );

  const save = async () => {
    setSaving(true);
    setNote('');
    try {
      const r = await fetch('/api/admin/features', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          MaintenanceMode: maintenance,
          MaintenanceMessage: message,
          DisabledProviders: disabled,
        }),
      });
      const d = (await r.json()) as any;
      if (!r.ok) throw new Error(d.error || 'Save failed');
      setNote('Saved. Visitors pick this up within a minute.');
      onSaved();
    } catch (e) {
      setNote(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className='space-y-6'>
      <div className={card}>
        <label className='flex items-center gap-3'>
          <input
            type='checkbox'
            checked={maintenance}
            onChange={(e) => setMaintenance(e.target.checked)}
            className='h-4 w-4'
          />
          <span className='text-sm font-medium text-gray-900 dark:text-gray-100'>
            Maintenance mode (only admins can use the site)
          </span>
        </label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={300}
          rows={2}
          placeholder='Message shown to visitors (optional)'
          className='mt-3 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100'
        />
      </div>

      <div>
        <h4 className='mb-1 text-sm font-medium text-gray-900 dark:text-gray-100'>
          Streaming servers
        </h4>
        <p className='mb-3 text-xs text-gray-500'>
          Untick a server to hide it from the player and skip it in
          auto-fallback. At least one must stay on.
        </p>
        <div className='grid gap-2 sm:grid-cols-2'>
          {TMDB_PLAYER_PROVIDERS.map((p) => {
            const st = health[p.id]?.status;
            const dot =
              st === 'up'
                ? 'bg-green-500'
                : st === 'slow'
                  ? 'bg-yellow-500'
                  : st === 'down'
                    ? 'bg-red-500'
                    : 'bg-gray-400';
            return (
              <label key={p.id} className={`${card} flex items-center gap-3`}>
                <input
                  type='checkbox'
                  checked={!disabled.includes(p.id)}
                  onChange={() => toggle(p.id)}
                  className='h-4 w-4'
                />
                <span className={`h-2.5 w-2.5 rounded-full ${dot}`} />
                <span className='text-sm text-gray-900 dark:text-gray-100'>
                  {p.label}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      <div className='flex items-center gap-3'>
        <button onClick={save} disabled={saving} className={primary}>
          {saving ? 'Saving…' : 'Save'}
        </button>
        {note ? <span className='text-sm text-gray-500'>{note}</span> : null}
      </div>
    </div>
  );
}

export function ReportsPanel({ onChanged }: { onChanged: () => void }) {
  const [reports, setReports] = useState<ContentReport[] | null>(null);
  const [err, setErr] = useState('');

  const load = useCallback(async () => {
    try {
      const r = await fetch('/api/admin/reports');
      const d = (await r.json()) as any;
      if (!r.ok) throw new Error(d.error || 'Failed to load');
      setReports(d.reports || []);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to load');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const act = async (id: string, action: string) => {
    await fetch('/api/admin/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action }),
    });
    await load();
    onChanged();
  };

  if (err) return <p className='text-sm text-red-500'>{err}</p>;
  if (!reports) return <p className='text-sm text-gray-500'>Loading…</p>;
  if (reports.length === 0)
    return <p className='text-sm text-gray-500'>No reports yet.</p>;

  return (
    <ul className='space-y-3'>
      {reports.map((r) => (
        <li key={r.id} className={card}>
          <div className='flex flex-wrap items-center gap-2 text-xs'>
            <span className='rounded bg-gray-200 px-2 py-0.5 font-medium dark:bg-gray-700 dark:text-gray-100'>
              {r.type}
            </span>
            <span
              className={
                r.status === 'open' ? 'text-amber-500' : 'text-green-500'
              }
            >
              {r.status}
            </span>
            <span className='text-gray-500'>{fmt(r.createdAt)}</span>
          </div>
          <p className='mt-2 whitespace-pre-wrap text-sm text-gray-900 dark:text-gray-100'>
            {r.message}
          </p>
          {r.url ? (
            <p className='mt-1 break-all text-xs text-gray-500'>{r.url}</p>
          ) : null}
          {r.contact ? (
            <p className='mt-1 text-xs text-gray-500'>Contact: {r.contact}</p>
          ) : null}
          <div className='mt-3 flex gap-2'>
            {r.status === 'open' ? (
              <button onClick={() => act(r.id, 'resolve')} className={primary}>
                Mark resolved
              </button>
            ) : (
              <button onClick={() => act(r.id, 'reopen')} className={subtle}>
                Reopen
              </button>
            )}
            <button
              onClick={() => {
                if (window.confirm('Delete this report?'))
                  void act(r.id, 'delete');
              }}
              className={subtle}
            >
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function BackupPanel() {
  return (
    <div className='space-y-3 text-sm text-gray-700 dark:text-gray-300'>
      <p>
        Download a JSON copy of the admin settings (site config, users list,
        reports, audit log). Owner only. Keep it private.
      </p>
      <a href='/api/admin/export' className={`${primary} inline-block`}>
        Download backup
      </a>
    </div>
  );
}

export function GamificationPanel({
  initial,
  onSaved,
}: {
  initial?: {
    Enabled?: boolean;
    MinBoardUsers?: number;
    HiddenUsers?: string[];
    DisabledMissions?: string[];
    DisabledBadges?: string[];
  };
  onSaved: () => void;
}) {
  const [enabled, setEnabled] = useState(initial?.Enabled !== false);
  const [minUsers, setMinUsers] = useState(initial?.MinBoardUsers ?? 10);
  const [hidden, setHidden] = useState((initial?.HiddenUsers || []).join(', '));
  const [offMissions, setOffMissions] = useState<string[]>(
    initial?.DisabledMissions || [],
  );
  const [offBadges, setOffBadges] = useState<string[]>(
    initial?.DisabledBadges || [],
  );
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState('');

  const flip = (list: string[], id: string) =>
    list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

  const save = async () => {
    setSaving(true);
    setNote('');
    try {
      const r = await fetch('/api/admin/gamification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          Enabled: enabled,
          MinBoardUsers: Number(minUsers),
          HiddenUsers: hidden
            .split(',')
            .map((x) => x.trim())
            .filter(Boolean),
          DisabledMissions: offMissions,
          DisabledBadges: offBadges,
        }),
      });
      const d = (await r.json()) as any;
      if (!r.ok) throw new Error(d.error || 'Save failed');
      setNote('Saved.');
      onSaved();
    } catch (e) {
      setNote(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className='space-y-6'>
      <div className={card}>
        <label className='flex items-center gap-3'>
          <input
            type='checkbox'
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
          />
          <span className='text-sm font-medium'>
            Rewards on (points, badges, missions, profiles, leaderboard)
          </span>
        </label>
        <p className='mt-2 text-xs text-gray-500'>
          Needs the D1 database. Turning this off hides everything but keeps
          people&apos;s progress.
        </p>
      </div>

      <div className={card}>
        <label className='text-sm font-medium'>
          Leaderboard opens after this many public profiles
        </label>
        <input
          type='number'
          min={0}
          max={100}
          value={minUsers}
          onChange={(e) => setMinUsers(Number(e.target.value))}
          className='mt-2 block w-24 rounded-md border border-gray-300 bg-white px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-800'
        />
        <p className='mt-2 text-xs text-gray-500'>
          An empty board looks sad, so it stays hidden until there are enough
          people. Set 0 to always show it.
        </p>
      </div>

      <div className={card}>
        <label className='text-sm font-medium'>
          Hide these users from the leaderboard and public pages
        </label>
        <input
          value={hidden}
          onChange={(e) => setHidden(e.target.value)}
          placeholder='username1, username2'
          className='mt-2 block w-full rounded-md border border-gray-300 bg-white px-2 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-800'
        />
      </div>

      <div className={card}>
        <p className='mb-2 text-sm font-medium'>
          Missions (untick to turn off)
        </p>
        <div className='grid gap-1.5 sm:grid-cols-2'>
          {MISSIONS.map((m) => (
            <label key={m.id} className='flex items-center gap-2 text-sm'>
              <input
                type='checkbox'
                checked={!offMissions.includes(m.id)}
                onChange={() => setOffMissions(flip(offMissions, m.id))}
              />
              {m.title} ({m.points})
            </label>
          ))}
        </div>
      </div>

      <div className={card}>
        <p className='mb-2 text-sm font-medium'>Badges (untick to turn off)</p>
        <div className='grid gap-1.5 sm:grid-cols-2'>
          {BADGES.map((b) => (
            <label key={b.id} className='flex items-center gap-2 text-sm'>
              <input
                type='checkbox'
                checked={!offBadges.includes(b.id)}
                onChange={() => setOffBadges(flip(offBadges, b.id))}
              />
              {b.name}
            </label>
          ))}
        </div>
      </div>

      <div className='flex items-center gap-3'>
        <button className={primary} onClick={save} disabled={saving}>
          {saving ? 'Saving…' : 'Save'}
        </button>
        {note ? <span className='text-sm text-gray-500'>{note}</span> : null}
      </div>
    </div>
  );
}
