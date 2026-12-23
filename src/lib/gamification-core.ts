/**
 * Rewards: points, levels, badges and missions. Pure logic only (no database), so it can be tested.
 * Everything is worked out from data the site already stores, so numbers cannot be claimed from the client.
 */

const DAY_MS = 86_400_000;
/** Days and weeks follow Indian time (IST, UTC+5:30). */
export const TZ_OFFSET_MS = 330 * 60 * 1000;

export function istDay(ts: number): string {
  return new Date(ts + TZ_OFFSET_MS).toISOString().slice(0, 10);
}

export function istDayStart(day: string): number {
  return Date.parse(`${day}T00:00:00Z`) - TZ_OFFSET_MS;
}

/** Monday of the week (IST) that contains ts, as YYYY-MM-DD. */
export function weekStartDay(ts: number): string {
  const dow = new Date(ts + TZ_OFFSET_MS).getUTCDay(); // 0 = Sunday
  return istDay(ts - ((dow + 6) % 7) * DAY_MS);
}

const prevDay = (day: string) =>
  new Date(Date.parse(`${day}T00:00:00Z`) - DAY_MS).toISOString().slice(0, 10);

/** days: distinct YYYY-MM-DD strings, any order. */
export function computeStreaks(
  days: string[],
  today: string,
): { current: number; best: number } {
  const set = new Set(days);
  if (set.size === 0) return { current: 0, best: 0 };

  let current = 0;
  let cursor = set.has(today) ? today : prevDay(today);
  while (set.has(cursor)) {
    current += 1;
    cursor = prevDay(cursor);
  }

  let best = 0;
  let run = 0;
  let last = '';
  for (const day of Array.from(set).sort()) {
    run = last && prevDay(day) === last ? run + 1 : 1;
    best = Math.max(best, run);
    last = day;
  }
  return { current, best };
}

export interface Stats {
  ratings: number;
  favorites: number;
  /** Titles watched for at least 5 minutes. */
  watched: number;
  activeDays: number;
  currentStreak: number;
  bestStreak: number;
  missionsClaimed: number;
  missionPoints: number;
  founding: boolean;
  today: { ratings: number; favorites: number; watched: number };
  week: {
    ratings: number;
    favorites: number;
    watched: number;
    activeDays: number;
    missionPoints: number;
  };
}

export const emptyStats = (): Stats => ({
  ratings: 0,
  favorites: 0,
  watched: 0,
  activeDays: 0,
  currentStreak: 0,
  bestStreak: 0,
  missionsClaimed: 0,
  missionPoints: 0,
  founding: false,
  today: { ratings: 0, favorites: 0, watched: 0 },
  week: {
    ratings: 0,
    favorites: 0,
    watched: 0,
    activeDays: 0,
    missionPoints: 0,
  },
});

const cap = (n: number, max: number) => Math.max(0, Math.min(n, max));

/** Caps keep one person from running away with it by spamming one action. */
export function computePoints(s: Stats): { total: number; weekly: number } {
  const total =
    cap(s.ratings, 200) * 2 +
    cap(s.favorites, 100) +
    cap(s.watched, 150) * 3 +
    cap(s.activeDays, 200) * 2 +
    s.missionPoints;
  const w = s.week;
  const weekly =
    cap(w.ratings, 15) * 2 +
    cap(w.favorites, 10) +
    cap(w.watched, 10) * 3 +
    cap(w.activeDays, 7) * 2 +
    w.missionPoints;
  return { total, weekly };
}

export interface LevelDef {
  name: string;
  min: number;
  /** Tailwind gradient classes */
  color: string;
}

export const LEVELS: LevelDef[] = [
  { name: 'Newcomer', min: 0, color: 'from-zinc-400 to-zinc-600' },
  { name: 'Viewer', min: 25, color: 'from-sky-400 to-blue-600' },
  { name: 'Regular', min: 70, color: 'from-emerald-400 to-teal-600' },
  { name: 'Fan', min: 140, color: 'from-lime-400 to-green-600' },
  { name: 'Cinephile', min: 240, color: 'from-amber-400 to-orange-600' },
  { name: 'Critic', min: 380, color: 'from-orange-400 to-red-600' },
  { name: 'Insider', min: 560, color: 'from-rose-400 to-pink-600' },
  { name: 'Legend', min: 800, color: 'from-fuchsia-400 to-purple-600' },
  { name: 'Icon', min: 1100, color: 'from-violet-400 to-indigo-600' },
  { name: 'Luma Legend', min: 1500, color: 'from-yellow-300 to-amber-500' },
];

export function levelFor(points: number) {
  let idx = 0;
  LEVELS.forEach((l, i) => {
    if (points >= l.min) idx = i;
  });
  const cur = LEVELS[idx];
  const next = LEVELS[idx + 1] ?? null;
  return {
    level: idx + 1,
    name: cur.name,
    color: cur.color,
    nextName: next?.name ?? null,
    intoLevel: points - cur.min,
    forNext: next ? next.min - cur.min : 0,
    progress: next ? Math.min(1, (points - cur.min) / (next.min - cur.min)) : 1,
  };
}

export type BadgeShape =
  'circle' | 'hex' | 'shield' | 'diamond' | 'star' | 'octagon';

export interface BadgeDef {
  id: string;
  name: string;
  /** How to earn it, shown on the profile. */
  how: string;
  icon: string; // lucide icon name, resolved in the UI
  shape: BadgeShape;
  /** Tailwind gradient for the inside of the badge */
  accent: string;
  /** Needed amounts for bronze, silver, gold. A single entry means a one-off badge. */
  tiers: number[];
  value: (s: Stats, ctx: BadgeContext) => number;
}

export interface BadgeContext {
  /** 1-based rank this week among public users, or null. */
  weeklyRank: number | null;
}

export const BADGES: BadgeDef[] = [
  {
    id: 'critic',
    name: 'Critic',
    how: 'Rate titles',
    icon: 'Star',
    shape: 'hex',
    accent: 'from-amber-300 to-orange-500',
    tiers: [1, 10, 50],
    value: (s) => s.ratings,
  },
  {
    id: 'binge',
    name: 'Binge Watcher',
    how: 'Watch titles for 5+ minutes',
    icon: 'Film',
    shape: 'shield',
    accent: 'from-rose-400 to-red-600',
    tiers: [1, 10, 40],
    value: (s) => s.watched,
  },
  {
    id: 'collector',
    name: 'Collector',
    how: 'Add titles to your list',
    icon: 'Bookmark',
    shape: 'diamond',
    accent: 'from-sky-300 to-blue-600',
    tiers: [5, 25, 100],
    value: (s) => s.favorites,
  },
  {
    id: 'regular',
    name: 'Regular',
    how: 'Visit on different days',
    icon: 'CalendarCheck',
    shape: 'circle',
    accent: 'from-emerald-300 to-teal-600',
    tiers: [3, 15, 45],
    value: (s) => s.activeDays,
  },
  {
    id: 'streaker',
    name: 'Streaker',
    how: 'Visit several days in a row',
    icon: 'Flame',
    shape: 'octagon',
    accent: 'from-orange-300 to-red-500',
    tiers: [3, 7, 30],
    value: (s) => s.bestStreak,
  },
  {
    id: 'mission',
    name: 'Mission Master',
    how: 'Complete missions',
    icon: 'Target',
    shape: 'star',
    accent: 'from-violet-300 to-purple-600',
    tiers: [1, 10, 40],
    value: (s) => s.missionsClaimed,
  },
  {
    id: 'founding',
    name: 'Founding Member',
    how: 'Among the first 100 people to sign up',
    icon: 'Crown',
    shape: 'shield',
    accent: 'from-yellow-200 to-amber-500',
    tiers: [1],
    value: (s) => (s.founding ? 1 : 0),
  },
  {
    id: 'weekly_top',
    name: 'Weekly Top 3',
    how: 'Finish in the top 3 this week',
    icon: 'Trophy',
    shape: 'hex',
    accent: 'from-fuchsia-300 to-pink-600',
    tiers: [1],
    value: (_s, ctx) =>
      ctx.weeklyRank !== null && ctx.weeklyRank <= 3 ? 1 : 0,
  },
];

export const TIER_NAMES = ['Locked', 'Bronze', 'Silver', 'Gold'] as const;

export interface EarnedBadge {
  id: string;
  name: string;
  how: string;
  icon: string;
  shape: BadgeShape;
  accent: string;
  /** 0 = locked, 1 bronze, 2 silver, 3 gold (one-off badges are 3 when earned). */
  tier: number;
  tierName: string;
  value: number;
  nextAt: number | null;
}

export function badgesFor(
  s: Stats,
  ctx: BadgeContext,
  disabled: string[] = [],
): EarnedBadge[] {
  return BADGES.filter((b) => !disabled.includes(b.id)).map((b) => {
    const value = b.value(s, ctx);
    const reached = b.tiers.filter((t) => value >= t).length;
    const oneOff = b.tiers.length === 1;
    const tier = oneOff ? (reached ? 3 : 0) : reached;
    return {
      id: b.id,
      name: b.name,
      how: b.how,
      icon: b.icon,
      shape: b.shape,
      accent: b.accent,
      tier,
      tierName: TIER_NAMES[tier],
      value,
      nextAt: !oneOff && reached < b.tiers.length ? b.tiers[reached] : null,
    };
  });
}

export interface MissionDef {
  id: string;
  period: 'day' | 'week';
  title: string;
  target: number;
  points: number;
  value: (s: Stats) => number;
}

export const MISSIONS: MissionDef[] = [
  {
    id: 'd_rate3',
    period: 'day',
    title: 'Rate 3 titles today',
    target: 3,
    points: 10,
    value: (s) => s.today.ratings,
  },
  {
    id: 'd_fav2',
    period: 'day',
    title: 'Add 2 titles to your list today',
    target: 2,
    points: 6,
    value: (s) => s.today.favorites,
  },
  {
    id: 'd_watch1',
    period: 'day',
    title: 'Watch a title for 5+ minutes today',
    target: 1,
    points: 8,
    value: (s) => s.today.watched,
  },
  {
    id: 'w_rate10',
    period: 'week',
    title: 'Rate 10 titles this week',
    target: 10,
    points: 30,
    value: (s) => s.week.ratings,
  },
  {
    id: 'w_watch3',
    period: 'week',
    title: 'Watch 3 different titles this week',
    target: 3,
    points: 25,
    value: (s) => s.week.watched,
  },
  {
    id: 'w_days5',
    period: 'week',
    title: 'Visit on 5 different days this week',
    target: 5,
    points: 30,
    value: (s) => s.week.activeDays,
  },
  {
    id: 'w_fav5',
    period: 'week',
    title: 'Add 5 titles to your list this week',
    target: 5,
    points: 15,
    value: (s) => s.week.favorites,
  },
];

export const missionPeriodKey = (m: MissionDef, now: number) =>
  m.period === 'day' ? istDay(now) : weekStartDay(now);

export interface MissionState {
  id: string;
  period: 'day' | 'week';
  title: string;
  target: number;
  points: number;
  progress: number;
  claimed: boolean;
  claimable: boolean;
}

/** claimed: set of "missionId|period" keys already claimed. */
export function missionStates(
  s: Stats,
  claimed: Set<string>,
  now: number,
  disabled: string[] = [],
): MissionState[] {
  return MISSIONS.filter((m) => !disabled.includes(m.id)).map((m) => {
    const progress = Math.min(m.value(s), m.target);
    const isClaimed = claimed.has(`${m.id}|${missionPeriodKey(m, now)}`);
    return {
      id: m.id,
      period: m.period,
      title: m.title,
      target: m.target,
      points: m.points,
      progress,
      claimed: isClaimed,
      claimable: !isClaimed && progress >= m.target,
    };
  });
}
