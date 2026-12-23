/* eslint-disable @typescript-eslint/no-explicit-any */
import type { GamificationSettings } from './admin.types';
import {
  type EarnedBadge,
  type Stats,
  badgesFor,
  computePoints,
  computeStreaks,
  emptyStats,
  istDay,
  istDayStart,
  levelFor,
  missionPeriodKey,
  MISSIONS,
  missionStates,
  weekStartDay,
} from './gamification-core';
import { getRatingsDb } from './ratings';

export function rewardsSupported(): boolean {
  return process.env.NEXT_PUBLIC_STORAGE_TYPE === 'd1';
}

let ready: Promise<void> | null = null;

async function conn() {
  const d = await getRatingsDb(); // also makes sure the ratings table exists
  if (!ready) {
    ready = d
      .batch([
        d.prepare(
          'CREATE TABLE IF NOT EXISTS user_profiles (username TEXT PRIMARY KEY, is_public INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL)',
        ),
        d.prepare(
          'CREATE TABLE IF NOT EXISTS user_days (username TEXT NOT NULL, day TEXT NOT NULL, PRIMARY KEY (username, day))',
        ),
        d.prepare(
          'CREATE TABLE IF NOT EXISTS mission_claims (username TEXT NOT NULL, mission_id TEXT NOT NULL, period TEXT NOT NULL, points INTEGER NOT NULL, claimed_at INTEGER NOT NULL, PRIMARY KEY (username, mission_id, period))',
        ),
      ])
      .then(() => undefined)
      .catch((e: unknown) => {
        ready = null;
        throw e;
      });
  }
  await ready;
  return d;
}

/** Everything is worked out from rows the site already keeps. Watching counts at 5+ minutes. */
export async function getStats(
  username: string,
  now = Date.now(),
): Promise<{ stats: Stats; claimed: Set<string> }> {
  const d = await conn();
  const today = istDay(now);
  const todayStart = istDayStart(today);
  const weekStartStr = weekStartDay(now);
  const weekStart = istDayStart(weekStartStr);
  const q = (sql: string, ...b: any[]) => d.prepare(sql).bind(...b);

  const r = await d.batch([
    q('SELECT COUNT(*) AS c FROM title_ratings WHERE username = ?', username),
    q(
      'SELECT COUNT(*) AS c FROM title_ratings WHERE username = ? AND updated_at >= ?',
      username,
      todayStart,
    ),
    q(
      'SELECT COUNT(*) AS c FROM title_ratings WHERE username = ? AND updated_at >= ?',
      username,
      weekStart,
    ),
    q('SELECT COUNT(*) AS c FROM favorites WHERE username = ?', username),
    q(
      'SELECT COUNT(*) AS c FROM favorites WHERE username = ? AND save_time >= ?',
      username,
      todayStart,
    ),
    q(
      'SELECT COUNT(*) AS c FROM favorites WHERE username = ? AND save_time >= ?',
      username,
      weekStart,
    ),
    q(
      'SELECT COUNT(*) AS c FROM play_records WHERE username = ? AND play_time >= 300',
      username,
    ),
    q(
      'SELECT COUNT(*) AS c FROM play_records WHERE username = ? AND play_time >= 300 AND save_time >= ?',
      username,
      todayStart,
    ),
    q(
      'SELECT COUNT(*) AS c FROM play_records WHERE username = ? AND play_time >= 300 AND save_time >= ?',
      username,
      weekStart,
    ),
    q(
      'SELECT day FROM user_days WHERE username = ? ORDER BY day DESC LIMIT 400',
      username,
    ),
    q(
      'SELECT mission_id, period, points, claimed_at FROM mission_claims WHERE username = ?',
      username,
    ),
    q(
      'SELECT COUNT(*) AS c FROM users WHERE rowid <= (SELECT rowid FROM users WHERE username = ?)',
      username,
    ),
  ]);

  const n = (i: number) => Number((r[i].results as any[])?.[0]?.c ?? 0);
  const days = ((r[9].results as any[]) || []).map((x) => String(x.day));
  const claims = (r[10].results as any[]) || [];
  const { current, best } = computeStreaks(days, today);
  const founding = n(11) >= 1 && n(11) <= 100;

  const stats = emptyStats();
  stats.ratings = n(0);
  stats.favorites = n(3);
  stats.watched = n(6);
  stats.activeDays = days.length;
  stats.currentStreak = current;
  stats.bestStreak = best;
  stats.founding = founding;
  stats.today = { ratings: n(1), favorites: n(4), watched: n(7) };
  stats.week = {
    ratings: n(2),
    favorites: n(5),
    watched: n(8),
    activeDays: days.filter((x) => x >= weekStartStr && x <= today).length,
    missionPoints: 0,
  };
  for (const c of claims) {
    stats.missionsClaimed += 1;
    stats.missionPoints += Number(c.points) || 0;
    if (Number(c.claimed_at) >= weekStart) {
      stats.week.missionPoints += Number(c.points) || 0;
    }
  }
  const claimed = new Set<string>(
    claims.map((c) => `${c.mission_id}|${c.period}`),
  );
  return { stats, claimed };
}

export async function recordDay(username: string, now = Date.now()) {
  const d = await conn();
  await d
    .prepare('INSERT OR IGNORE INTO user_days (username, day) VALUES (?, ?)')
    .bind(username, istDay(now))
    .run();
}

export async function getIsPublic(username: string): Promise<boolean> {
  const d = await conn();
  const row = await d
    .prepare('SELECT is_public FROM user_profiles WHERE username = ?')
    .bind(username)
    .first<{ is_public: number }>();
  return row?.is_public === 1;
}

export async function setIsPublic(username: string, value: boolean) {
  const d = await conn();
  await d
    .prepare(
      'INSERT INTO user_profiles (username, is_public, updated_at) VALUES (?, ?, ?) ON CONFLICT(username) DO UPDATE SET is_public = excluded.is_public, updated_at = excluded.updated_at',
    )
    .bind(username, value ? 1 : 0, Date.now())
    .run();
}

export async function claimMission(
  username: string,
  missionId: string,
  settings: GamificationSettings,
  now = Date.now(),
): Promise<{ ok: true; points: number } | { ok: false; error: string }> {
  const m = MISSIONS.find((x) => x.id === missionId);
  if (!m || settings.DisabledMissions.includes(m.id)) {
    return { ok: false, error: 'Unknown mission' };
  }
  const { stats } = await getStats(username, now);
  if (m.value(stats) < m.target) {
    return { ok: false, error: 'Not finished yet' };
  }
  const d = await conn();
  const res = await d
    .prepare(
      'INSERT OR IGNORE INTO mission_claims (username, mission_id, period, points, claimed_at) VALUES (?, ?, ?, ?, ?)',
    )
    .bind(username, m.id, missionPeriodKey(m, now), m.points, now)
    .run();
  if (!res.meta || res.meta.changes === 0) {
    return { ok: false, error: 'Already claimed' };
  }
  return { ok: true, points: m.points };
}

export interface BoardRow {
  username: string;
  points: number;
  level: number;
  levelName: string;
  levelColor: string;
  badges: Pick<
    EarnedBadge,
    'id' | 'name' | 'icon' | 'shape' | 'accent' | 'tier'
  >[];
}

const boardCache = new Map<
  string,
  { at: number; rows: BoardRow[]; totalPublic: number }
>();
const BOARD_TTL_MS = 120_000;

export async function getLeaderboard(
  range: 'week' | 'all',
  settings: GamificationSettings,
): Promise<{ rows: BoardRow[]; totalPublic: number }> {
  const key = `${range}|${settings.HiddenUsers.join(',')}|${settings.DisabledBadges.join(',')}`;
  const hit = boardCache.get(key);
  if (hit && Date.now() - hit.at < BOARD_TTL_MS) return hit;

  const d = await conn();
  const res = await d
    .prepare(
      'SELECT username FROM user_profiles WHERE is_public = 1 ORDER BY updated_at LIMIT 300',
    )
    .all<{ username: string }>();
  const hidden = new Set(settings.HiddenUsers.map((x) => x.toLowerCase()));
  const names = (res.results || [])
    .map((x) => x.username)
    .filter((x) => !hidden.has(x.toLowerCase()));

  const rows: BoardRow[] = [];
  for (let i = 0; i < names.length; i += 10) {
    const chunk = names.slice(i, i + 10);
    const got = await Promise.all(chunk.map((u) => getStats(u)));
    chunk.forEach((u, j) => {
      const { stats } = got[j];
      const p = computePoints(stats);
      const points = range === 'week' ? p.weekly : p.total;
      if (points <= 0) return;
      const lv = levelFor(p.total);
      const badges = badgesFor(
        stats,
        { weeklyRank: null },
        settings.DisabledBadges,
      )
        .filter((b) => b.tier > 0)
        .sort((a, b) => b.tier - a.tier)
        .slice(0, 3)
        .map(({ id, name, icon, shape, accent, tier }) => ({
          id,
          name,
          icon,
          shape,
          accent,
          tier,
        }));
      rows.push({
        username: u,
        points,
        level: lv.level,
        levelName: lv.name,
        levelColor: lv.color,
        badges,
      });
    });
  }
  rows.sort(
    (a, b) => b.points - a.points || a.username.localeCompare(b.username),
  );
  const out = {
    at: Date.now(),
    rows: rows.slice(0, 20),
    totalPublic: names.length,
  };
  boardCache.set(key, out);
  return out;
}

export async function getWeeklyRank(
  username: string,
  settings: GamificationSettings,
): Promise<number | null> {
  try {
    const { rows } = await getLeaderboard('week', settings);
    const i = rows.findIndex((r) => r.username === username);
    return i === -1 ? null : i + 1;
  } catch {
    return null;
  }
}

export async function buildProfile(
  username: string,
  settings: GamificationSettings,
  opts: { self: boolean },
  now = Date.now(),
) {
  const [{ stats, claimed }, isPublic, weeklyRank] = await Promise.all([
    getStats(username, now),
    getIsPublic(username),
    getWeeklyRank(username, settings),
  ]);
  const points = computePoints(stats);
  const base = {
    username,
    isPublic,
    points,
    level: levelFor(points.total),
    streak: { current: stats.currentStreak, best: stats.bestStreak },
    weeklyRank,
    badges: badgesFor(stats, { weeklyRank }, settings.DisabledBadges),
  };
  if (!opts.self) return base;
  return {
    ...base,
    counts: {
      ratings: stats.ratings,
      favorites: stats.favorites,
      watched: stats.watched,
      activeDays: stats.activeDays,
    },
    missions: missionStates(stats, claimed, now, settings.DisabledMissions),
  };
}
