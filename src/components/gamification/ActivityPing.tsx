'use client';

import { useEffect } from 'react';

import { getAuthInfoFromBrowserCookie } from '@/lib/auth';
import { useServerFlags } from '@/hooks/useServerFlags';

/** Quietly tells the server "this person visited today" (once a day per browser). */
export default function ActivityPing() {
  const { RewardsEnabled } = useServerFlags();
  useEffect(() => {
    if (!RewardsEnabled) return;
    if (!getAuthInfoFromBrowserCookie()?.username) return;
    const today = new Date().toDateString();
    try {
      if (localStorage.getItem('luma-ping-day') === today) return;
    } catch {
      /* storage blocked, ping anyway */
    }
    fetch('/api/gamification/ping', { method: 'POST' })
      .then((r) => {
        if (!r.ok) return;
        try {
          localStorage.setItem('luma-ping-day', today);
        } catch {
          /* ignore */
        }
      })
      .catch(() => undefined);
  }, [RewardsEnabled]);
  return null;
}
