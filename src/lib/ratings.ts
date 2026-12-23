/* eslint-disable @typescript-eslint/no-explicit-any */
import { getD1Database } from './d1.db';

const KEY_RE = /^(movie|tv):\d{1,9}$/;

export function parseRatingKey(value: unknown): string | null {
  return typeof value === 'string' && KEY_RE.test(value) ? value : null;
}

export function parseRatingValue(value: unknown): number | null {
  return typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 5
    ? value
    : null;
}

export function ratingsSupported(): boolean {
  return process.env.NEXT_PUBLIC_STORAGE_TYPE === 'd1';
}

let tableReady: Promise<void> | null = null;

export async function getRatingsDb() {
  const d = await getD1Database();
  if (!tableReady) {
    tableReady = d
      .prepare(
        'CREATE TABLE IF NOT EXISTS title_ratings (username TEXT NOT NULL, media_key TEXT NOT NULL, rating INTEGER NOT NULL, updated_at INTEGER NOT NULL, PRIMARY KEY (username, media_key))',
      )
      .run()
      .then(() =>
        d
          .prepare(
            'CREATE INDEX IF NOT EXISTS idx_title_ratings_key ON title_ratings (media_key)',
          )
          .run(),
      )
      .then(() => undefined)
      .catch((e) => {
        tableReady = null;
        throw e;
      });
  }
  await tableReady;
  return d;
}

export async function getSummary(
  key: string,
): Promise<{ average: number; count: number }> {
  const d = await getRatingsDb();
  const row = await d
    .prepare(
      'SELECT AVG(rating) AS avg, COUNT(*) AS cnt FROM title_ratings WHERE media_key = ?',
    )
    .bind(key)
    .first<{ avg: number | null; cnt: number }>();
  const count = row?.cnt ?? 0;
  return {
    average: count ? Math.round((row?.avg ?? 0) * 10) / 10 : 0,
    count,
  };
}

export async function getMine(
  username: string,
  key: string,
): Promise<number | null> {
  const d = await getRatingsDb();
  const row = await d
    .prepare(
      'SELECT rating FROM title_ratings WHERE username = ? AND media_key = ?',
    )
    .bind(username, key)
    .first<{ rating: number }>();
  return row?.rating ?? null;
}

export async function setRating(
  username: string,
  key: string,
  rating: number,
): Promise<void> {
  const d = await getRatingsDb();
  await d
    .prepare(
      'INSERT INTO title_ratings (username, media_key, rating, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(username, media_key) DO UPDATE SET rating = excluded.rating, updated_at = excluded.updated_at',
    )
    .bind(username, key, rating, Date.now())
    .run();
}

export async function deleteRating(
  username: string,
  key: string,
): Promise<void> {
  const d = await getRatingsDb();
  await d
    .prepare('DELETE FROM title_ratings WHERE username = ? AND media_key = ?')
    .bind(username, key)
    .run();
}
