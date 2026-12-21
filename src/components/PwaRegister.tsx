'use client';

import { useEffect } from 'react';

/** Registers the tiny service worker that makes the site installable. */
export default function PwaRegister() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator))
      return;
    navigator.serviceWorker.register('/luma-sw.js').catch(() => undefined);
  }, []);
  return null;
}
