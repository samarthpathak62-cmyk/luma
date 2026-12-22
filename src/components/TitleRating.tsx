'use client';

import { Star } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

import { getAuthInfoFromBrowserCookie } from '@/lib/auth';

/** Community star rating (1-5) for a title. Everyone sees the average; rating needs an account. */
export default function TitleRating({
  mediaType,
  id,
}: {
  mediaType: 'movie' | 'tv';
  id: number | string;
}) {
  const router = useRouter();
  const key = `${mediaType}:${id}`;
  const [supported, setSupported] = useState(true);
  const [summary, setSummary] = useState({ average: 0, count: 0 });
  const [mine, setMine] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let off = false;
    fetch(`/api/ratings/summary?key=${encodeURIComponent(key)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (off || !d) return;
        setSupported(d.supported !== false);
        setSummary({ average: d.average || 0, count: d.count || 0 });
      })
      .catch(() => !off && setSupported(false));
    if (getAuthInfoFromBrowserCookie()) {
      fetch(`/api/ratings?key=${encodeURIComponent(key)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => !off && d && setMine(d.mine ?? null))
        .catch(() => undefined);
    }
    return () => {
      off = true;
    };
  }, [key]);

  const rate = useCallback(
    async (value: number) => {
      if (!getAuthInfoFromBrowserCookie()) {
        router.push(
          `/login?redirect=${encodeURIComponent(
            window.location.pathname + window.location.search,
          )}`,
        );
        return;
      }
      if (busy) return;
      setBusy(true);
      try {
        const removing = mine === value;
        const res = await fetch(
          removing
            ? `/api/ratings?key=${encodeURIComponent(key)}`
            : '/api/ratings',
          removing
            ? { method: 'DELETE' }
            : {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ key, rating: value }),
              },
        );
        if (res.ok) {
          const d = await res.json();
          setMine(d.mine ?? null);
          setSummary({ average: d.average || 0, count: d.count || 0 });
        }
      } finally {
        setBusy(false);
      }
    },
    [busy, key, mine, router],
  );

  if (!supported) return null;

  const shown = hover ?? mine ?? 0;
  return (
    <div className='flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/80'>
      <div
        className='flex items-center'
        onMouseLeave={() => setHover(null)}
        role='group'
        aria-label='Rate this title'
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type='button'
            disabled={busy}
            onMouseEnter={() => setHover(n)}
            onClick={() => void rate(n)}
            aria-label={`Rate ${n} star${n > 1 ? 's' : ''}`}
            className='p-0.5'
          >
            <Star
              className={`h-5 w-5 transition-colors ${
                n <= shown ? 'text-yellow-400' : 'text-white/30'
              }`}
              fill={n <= shown ? 'currentColor' : 'none'}
            />
          </button>
        ))}
      </div>
      <span>
        {summary.count > 0
          ? `${summary.average.toFixed(1)} from ${summary.count} ${
              summary.count === 1 ? 'person' : 'people'
            }`
          : 'Be the first to rate this'}
        {mine ? ` · You: ${mine}★` : ''}
      </span>
    </div>
  );
}
