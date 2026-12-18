/**
 * Discord invite helpers. Only real Discord invite URLs are accepted so the admin
 * field can never be used to inject `javascript:` or arbitrary redirect links.
 */
const INVITE_HOSTS = new Set(['discord.gg', 'discord.com', 'discordapp.com']);

/** Returns a clean https invite URL, '' for empty input, or null if invalid. */
export function normalizeDiscordInvite(value: unknown): string | null {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') return null;

  let raw = value.trim();
  if (!raw) return '';
  if (raw.length > 200) return null;

  // Allow bare "discord.gg/abc" or just a "abc" invite code pasted by the admin.
  if (!/^https?:\/\//i.test(raw)) {
    raw = /^[\w-]{2,64}$/.test(raw)
      ? `https://discord.gg/${raw}`
      : `https://${raw}`;
  }

  try {
    const url = new URL(raw);
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    if (url.protocol !== 'https:' || url.username || url.password) return null;
    if (!INVITE_HOSTS.has(host)) return null;

    const parts = url.pathname.split('/').filter(Boolean);
    const code =
      host === 'discord.gg' ? parts[0] : parts[0] === 'invite' ? parts[1] : '';
    if (!code || !/^[\w-]{2,64}$/.test(code)) return null;

    return `https://discord.gg/${code}`;
  } catch {
    return null;
  }
}
