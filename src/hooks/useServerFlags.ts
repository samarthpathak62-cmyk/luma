'use client';

import { useEffect, useState } from 'react';

export interface ServerFlags {
  MaintenanceMode: boolean;
  MaintenanceMessage: string;
  DisabledProviders: string[];
  RewardsEnabled: boolean;
}

const DEFAULT_FLAGS: ServerFlags = {
  MaintenanceMode: false,
  MaintenanceMessage: '',
  DisabledProviders: [],
  RewardsEnabled: false,
};

let cache: { at: number; flags: ServerFlags } | null = null;
const TTL_MS = 60_000;

/** Reads admin-controlled flags from /api/server-config (cached for a minute). */
export function useServerFlags(): ServerFlags {
  const [flags, setFlags] = useState<ServerFlags>(
    cache && Date.now() - cache.at < TTL_MS ? cache.flags : DEFAULT_FLAGS,
  );

  useEffect(() => {
    if (cache && Date.now() - cache.at < TTL_MS) return;
    let cancelled = false;
    fetch('/api/server-config')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const f = data?.Features;
        if (!f || cancelled) return;
        const next: ServerFlags = {
          MaintenanceMode: !!f.MaintenanceMode,
          MaintenanceMessage:
            typeof f.MaintenanceMessage === 'string'
              ? f.MaintenanceMessage
              : '',
          DisabledProviders: Array.isArray(f.DisabledProviders)
            ? f.DisabledProviders.filter((x: unknown) => typeof x === 'string')
            : [],
          RewardsEnabled: !!data?.RewardsEnabled,
        };
        cache = { at: Date.now(), flags: next };
        setFlags(next);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  return flags;
}
