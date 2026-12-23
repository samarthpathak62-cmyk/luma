/* eslint-disable @typescript-eslint/no-non-null-assertion */
import {
  BADGES,
  badgesFor,
  computePoints,
  computeStreaks,
  emptyStats,
  istDay,
  istDayStart,
  levelFor,
  missionStates,
  weekStartDay,
} from './gamification-core';

// 2026-12-22 is a Tuesday. 11:00 IST = 05:30 UTC.
const TUE = Date.parse('2026-12-22T05:30:00Z');

describe('IST day and week helpers', () => {
  it('uses Indian time for the day', () => {
    // 20:00 UTC on the 21st is already the 22nd in India.
    expect(istDay(Date.parse('2026-12-21T20:00:00Z'))).toBe('2026-12-22');
    expect(istDay(Date.parse('2026-12-21T18:00:00Z'))).toBe('2026-12-21');
  });
  it('finds the Monday of the week', () => {
    expect(weekStartDay(TUE)).toBe('2026-12-21');
    expect(weekStartDay(Date.parse('2026-12-27T10:00:00Z'))).toBe('2026-12-21'); // Sunday
    expect(weekStartDay(Date.parse('2026-12-28T10:00:00Z'))).toBe('2026-12-28'); // next Monday
  });
  it('gives day start in ms', () => {
    expect(istDayStart('2026-12-22')).toBe(Date.parse('2026-12-21T18:30:00Z'));
  });
});

describe('computeStreaks', () => {
  it('counts a run ending today or yesterday', () => {
    expect(
      computeStreaks(['2026-12-22', '2026-12-21', '2026-12-20'], '2026-12-22'),
    ).toEqual({ current: 3, best: 3 });
    expect(computeStreaks(['2026-12-21', '2026-12-20'], '2026-12-22')).toEqual({
      current: 2,
      best: 2,
    });
  });
  it('breaks the current streak after a gap but keeps the best', () => {
    const r = computeStreaks(
      ['2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13', '2026-12-20'],
      '2026-12-22',
    );
    expect(r).toEqual({ current: 0, best: 4 });
  });
  it('handles no days', () => {
    expect(computeStreaks([], '2026-12-22')).toEqual({ current: 0, best: 0 });
  });
});

describe('points and levels', () => {
  it('adds up and applies caps', () => {
    const s = emptyStats();
    s.ratings = 1000;
    s.favorites = 1000;
    s.watched = 1000;
    s.activeDays = 1000;
    expect(computePoints(s).total).toBe(200 * 2 + 100 + 150 * 3 + 200 * 2);
    s.week = {
      ratings: 99,
      favorites: 99,
      watched: 99,
      activeDays: 99,
      missionPoints: 5,
    };
    expect(computePoints(s).weekly).toBe(15 * 2 + 10 + 10 * 3 + 7 * 2 + 5);
  });
  it('maps points to levels', () => {
    expect(levelFor(0)).toMatchObject({ level: 1, name: 'Newcomer' });
    expect(levelFor(25)).toMatchObject({ level: 2, name: 'Viewer' });
    expect(levelFor(99999)).toMatchObject({
      level: 10,
      progress: 1,
      nextName: null,
    });
    expect(levelFor(10).progress).toBeCloseTo(10 / 25);
  });
});

describe('badges', () => {
  it('reaches tiers by value', () => {
    const s = emptyStats();
    s.ratings = 10;
    const critic = badgesFor(s, { weeklyRank: null }).find(
      (b) => b.id === 'critic',
    )!;
    expect(critic).toMatchObject({ tier: 2, tierName: 'Silver', nextAt: 50 });
  });
  it('treats founding and weekly top as one-off badges', () => {
    const s = emptyStats();
    s.founding = true;
    const all = badgesFor(s, { weeklyRank: 2 });
    expect(all.find((b) => b.id === 'founding')!.tier).toBe(3);
    expect(all.find((b) => b.id === 'weekly_top')!.tier).toBe(3);
    expect(
      badgesFor(emptyStats(), { weeklyRank: 7 }).find(
        (b) => b.id === 'weekly_top',
      )!.tier,
    ).toBe(0);
  });
  it('hides disabled badges and has unique ids', () => {
    expect(
      badgesFor(emptyStats(), { weeklyRank: null }, ['critic']).some(
        (b) => b.id === 'critic',
      ),
    ).toBe(false);
    expect(new Set(BADGES.map((b) => b.id)).size).toBe(BADGES.length);
  });
});

describe('missions', () => {
  it('is claimable only when the target is reached and not yet claimed', () => {
    const s = emptyStats();
    s.today.ratings = 5;
    let m = missionStates(s, new Set(), TUE).find((x) => x.id === 'd_rate3')!;
    expect(m).toMatchObject({ progress: 3, claimable: true, claimed: false });
    m = missionStates(s, new Set(['d_rate3|2026-12-22']), TUE).find(
      (x) => x.id === 'd_rate3',
    )!;
    expect(m).toMatchObject({ claimable: false, claimed: true });
  });
  it('uses the week start as the weekly period', () => {
    const s = emptyStats();
    s.week.ratings = 10;
    const m = missionStates(s, new Set(['w_rate10|2026-12-21']), TUE).find(
      (x) => x.id === 'w_rate10',
    )!;
    expect(m.claimed).toBe(true);
  });
  it('skips disabled missions', () => {
    expect(
      missionStates(emptyStats(), new Set(), TUE, ['d_fav2']).some(
        (m) => m.id === 'd_fav2',
      ),
    ).toBe(false);
  });
});
