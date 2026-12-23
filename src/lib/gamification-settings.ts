import type { AdminConfig, GamificationSettings } from './admin.types';
import { BADGES, MISSIONS } from './gamification-core';

export const DEFAULT_GAMIFICATION: GamificationSettings = {
  Enabled: true,
  MinBoardUsers: 10,
  HiddenUsers: [],
  DisabledMissions: [],
  DisabledBadges: [],
};

export function getGamificationSettings(
  config: Pick<AdminConfig, 'Gamification'>,
): GamificationSettings {
  return { ...DEFAULT_GAMIFICATION, ...(config.Gamification || {}) };
}

export function parseGamificationInput(
  input: unknown,
): { ok: true; value: GamificationSettings } | { ok: false; error: string } {
  if (!input || typeof input !== 'object') {
    return { ok: false, error: 'Invalid request' };
  }
  const b = input as Record<string, unknown>;
  if (typeof b.Enabled !== 'boolean') {
    return { ok: false, error: 'Enabled must be true or false' };
  }
  const min = b.MinBoardUsers;
  if (
    typeof min !== 'number' ||
    !Number.isInteger(min) ||
    min < 0 ||
    min > 100
  ) {
    return { ok: false, error: 'Minimum leaderboard users must be 0 to 100' };
  }
  const list = (v: unknown) => (Array.isArray(v) ? v : []);
  const validMissions = new Set(MISSIONS.map((m) => m.id));
  const validBadges = new Set(BADGES.map((x) => x.id));
  const hidden = Array.from(
    new Set(
      list(b.HiddenUsers)
        .filter((x): x is string => typeof x === 'string')
        .map((x) => x.trim().slice(0, 64))
        .filter(Boolean),
    ),
  ).slice(0, 100);
  return {
    ok: true,
    value: {
      Enabled: b.Enabled,
      MinBoardUsers: min,
      HiddenUsers: hidden,
      DisabledMissions: list(b.DisabledMissions).filter(
        (x): x is string => typeof x === 'string' && validMissions.has(x),
      ),
      DisabledBadges: list(b.DisabledBadges).filter(
        (x): x is string => typeof x === 'string' && validBadges.has(x),
      ),
    },
  };
}
