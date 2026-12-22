import type { Metadata } from 'next';

import LegalPage from '@/components/LegalPage';

export const metadata: Metadata = {
  title: 'About | Luma Stream',
  description:
    'Luma Stream is a site to find movies, TV shows and anime, check ratings and trailers, and keep a list of favorites.',
};

export default function AboutPage() {
  return (
    <LegalPage title='About Luma Stream'>
      <p>
        Luma Stream is a place to find movies, TV shows and anime. Check what is
        trending, read about a title, watch the trailer, and keep a list of your
        favorites.
      </p>
      <h2>A few things to know</h2>
      <ul>
        <li>
          Titles, posters and details come from TMDB and other public sources.
        </li>
        <li>
          We don&apos;t host, upload or store any videos. Playback comes from
          players run by other websites, and we don&apos;t control them.
        </li>
        <li>An account is free. We never ask for card or payment details.</li>
      </ul>
      <p>
        This product uses the TMDB API but is not endorsed or certified by TMDB.
      </p>
    </LegalPage>
  );
}
