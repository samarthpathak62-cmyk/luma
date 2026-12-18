import { normalizeDiscordInvite } from './discord';

describe('normalizeDiscordInvite', () => {
  it.each([
    ['https://discord.gg/abcDEF1', 'https://discord.gg/abcDEF1'],
    ['discord.gg/abcDEF1', 'https://discord.gg/abcDEF1'],
    ['abcDEF1', 'https://discord.gg/abcDEF1'],
    ['https://discord.com/invite/abc-123', 'https://discord.gg/abc-123'],
    ['  https://www.discord.com/invite/xyz  ', 'https://discord.gg/xyz'],
    ['', ''],
    [undefined, ''],
  ])('accepts %s', (input, expected) => {
    expect(normalizeDiscordInvite(input)).toBe(expected);
  });

  it.each([
    'javascript:alert(1)',
    'https://evil.example/invite/abc',
    'https://discord.gg.evil.example/abc',
    'http://discord.gg/abc',
    'https://user:pw@discord.gg/abc',
    'https://discord.com/channels/1/2',
    'https://discord.gg/',
    123,
  ])('rejects %s', (input) => {
    expect(normalizeDiscordInvite(input)).toBeNull();
  });
});
