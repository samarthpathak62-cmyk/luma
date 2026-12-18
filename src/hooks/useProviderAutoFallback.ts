'use client';

import { useEffect, useRef } from 'react';

import {
  getAutoFallbackSettings,
  getNextFallbackProvider,
} from '@/lib/tmdb-player-sources';

const FAILURE_TYPES = new Set([
  'viduki:all-servers-failed',
  'all-servers-failed',
  'PLAYER_ERROR',
]);

export function useProviderAutoFallback(options: {
  currentProvider: string;
  embedUrl: string;
  onSwitch: (nextProvider: string) => void;
  /** Health-check me down mile providers — fallback inhe skip karega */
  skipProviders?: readonly string[];
}) {
  const { currentProvider, embedUrl, onSwitch, skipProviders } = options;
  const countRef = useRef(0);
  const lastUrlRef = useRef('');

  useEffect(() => {
    if (lastUrlRef.current !== embedUrl) {
      lastUrlRef.current = embedUrl;
      countRef.current = 0;
    }
  }, [embedUrl]);

  useEffect(() => {
    const cfg = getAutoFallbackSettings();
    if (!cfg.enabled || !embedUrl) return;

    const goNext = () => {
      if (countRef.current >= cfg.maxSwitches) return;
      const next = getNextFallbackProvider(currentProvider, skipProviders);
      if (!next) return;
      countRef.current += 1;
      onSwitch(next);
    };

    const onMessage = (event: MessageEvent) => {
      if (!cfg.switchOnFailureEvent) return;
      const data = event.data as { type?: string; event?: string } | null;
      if (!data || typeof data !== 'object') return;
      if (FAILURE_TYPES.has(String(data.type)) || data.event === 'error') {
        goNext();
      }
    };

    window.addEventListener('message', onMessage);

    let timer: ReturnType<typeof setTimeout> | undefined;
    if (cfg.watchdogMs > 0) timer = setTimeout(goNext, cfg.watchdogMs);

    return () => {
      window.removeEventListener('message', onMessage);
      if (timer) clearTimeout(timer);
    };
  }, [currentProvider, embedUrl, onSwitch, skipProviders]);
}
