import {
  getGamificationSettings,
  parseGamificationInput,
} from './gamification-settings';

const base = {
  Enabled: true,
  MinBoardUsers: 10,
  HiddenUsers: [],
  DisabledMissions: [],
  DisabledBadges: [],
};

describe('gamification settings', () => {
  it('fills defaults', () => {
    expect(getGamificationSettings({})).toMatchObject({
      Enabled: true,
      MinBoardUsers: 10,
    });
    expect(
      getGamificationSettings({ Gamification: { Enabled: false } }).Enabled,
    ).toBe(false);
  });
  it('validates input', () => {
    expect(parseGamificationInput({ ...base, Enabled: 'yes' }).ok).toBe(false);
    expect(parseGamificationInput({ ...base, MinBoardUsers: -1 }).ok).toBe(
      false,
    );
    expect(parseGamificationInput({ ...base, MinBoardUsers: 2.5 }).ok).toBe(
      false,
    );
    expect(parseGamificationInput(null).ok).toBe(false);
  });
  it('cleans lists', () => {
    const r = parseGamificationInput({
      ...base,
      HiddenUsers: [' bob ', 'bob', '', 5],
      DisabledMissions: ['d_rate3', 'nope'],
      DisabledBadges: ['critic', 'zzz'],
    });
    expect(r.ok && r.value).toMatchObject({
      HiddenUsers: ['bob'],
      DisabledMissions: ['d_rate3'],
      DisabledBadges: ['critic'],
    });
  });
});
